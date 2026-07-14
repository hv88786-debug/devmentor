"""
Blueprint generation service.

This is the single orchestration point:
  request -> prompt -> LLM call -> JSON extraction -> schema validation -> response

Routes should only ever call `generate_blueprint`; they should not know
about prompts, the LLM SDK, or JSON parsing details.
"""

import logging

from pydantic import ValidationError

from prompts.blueprint_prompt import build_messages
from schemas.blueprint_request import BlueprintRequest
from schemas.blueprint_response import BlueprintResponse
from services.llm_client import GroqBlueprintClient, LLMClientError
from utils.json_extraction import LLMJsonParseError, extract_json_object

logger = logging.getLogger(__name__)


class BlueprintGenerationError(RuntimeError):
    """
    Raised when a blueprint cannot be produced.

    `retryable` tells the route layer whether it's reasonable to surface
    a "try again" message (e.g. a transient parse/validation glitch) vs.
    a hard failure (e.g. missing API key, provider outage).
    """

    def __init__(self, message: str, *, retryable: bool = False) -> None:
        super().__init__(message)
        self.retryable = retryable


class BlueprintService:
    def __init__(self, llm_client: GroqBlueprintClient | None = None) -> None:
        # Lazily constructed by default so importing this module never
        # requires an API key to be present (useful for tests/tooling).
        self._llm_client = llm_client

    def _client(self) -> GroqBlueprintClient:
        if self._llm_client is None:
            self._llm_client = GroqBlueprintClient()
        return self._llm_client

    def generate_blueprint(self, payload: BlueprintRequest) -> BlueprintResponse:
        messages = build_messages(payload)

        try:
            raw_text = self._client().generate(messages)
        except LLMClientError as exc:
            logger.error("LLM call failed: %s", exc)
            raise BlueprintGenerationError(str(exc), retryable=True) from exc

        try:
            parsed_json = extract_json_object(raw_text)
        except LLMJsonParseError as exc:
            logger.error("Failed to parse LLM output as JSON: %s", exc)
            raise BlueprintGenerationError(
                "The model did not return valid JSON. Please try again.",
                retryable=True,
            ) from exc

        try:
            return BlueprintResponse.model_validate(parsed_json)
        except ValidationError as exc:
            logger.error("LLM JSON failed schema validation: %s", exc)
            raise BlueprintGenerationError(
                "The model's response did not match the expected blueprint "
                "schema. Please try again.",
                retryable=True,
            ) from exc


def get_blueprint_service() -> BlueprintService:
    """FastAPI dependency factory — one service instance per request."""
    return BlueprintService()
