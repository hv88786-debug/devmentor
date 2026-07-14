"""
Low-level LLM client (Groq).

Isolated from blueprint_service so the provider (model, SDK, retry
policy) can be swapped without touching business logic or prompt
construction.
"""

import logging

import groq

from prompts.blueprint_prompt import SYSTEM_PROMPT
from utils.config import get_settings

logger = logging.getLogger(__name__)


class LLMClientError(RuntimeError):
    """Raised when the LLM call fails after retries or returns no content."""


class GroqBlueprintClient:
    """Wraps a single structured chat-completion call to Groq."""

    def __init__(self) -> None:
        settings = get_settings()
        if not settings.groq_api_key:
            logger.error(
                "GROQ_API_KEY is not set. Configure it in the environment "
                "or a .env file before starting the service."
            )
            raise LLMClientError("The blueprint service is not configured correctly.")
        self._settings = settings
        self._client = groq.Groq(
            api_key=settings.groq_api_key,
            timeout=settings.llm_timeout_seconds,
            max_retries=settings.llm_max_retries,
        )

    def generate(self, messages: list[dict[str, str]]) -> str:
        """
        Send messages to the model and return the raw text content.

        Raises LLMClientError on transport failures or an empty/blocked
        response so the caller can translate it into a clean HTTP error.
        """
        # Groq's chat-completions API (OpenAI-shaped) takes the system
        # prompt as a regular message rather than a separate `system`
        # kwarg, so it's prepended here.
        full_messages = [{"role": "system", "content": SYSTEM_PROMPT}, *messages]

        try:
            response = self._client.chat.completions.create(
                model=self._settings.llm_model,
                max_completion_tokens=self._settings.llm_max_tokens,
                temperature=self._settings.llm_temperature,
                messages=full_messages,
            )
        except groq.RateLimitError as exc:
            logger.error("Groq rate limit hit: %s", exc)
            raise LLMClientError("The LLM provider is rate-limiting requests.") from exc
        except groq.APITimeoutError as exc:
            logger.error("Groq timeout: %s", exc)
            raise LLMClientError("LLM provider timed out.") from exc
        except groq.APIConnectionError as exc:
            logger.error("Groq connection error: %s", exc)
            raise LLMClientError("Could not reach the LLM provider.") from exc
        except groq.APIStatusError as exc:
            logger.error("Groq API error: %s", exc)
            raise LLMClientError("The LLM provider returned an error.") from exc

        choices = getattr(response, "choices", None) or []
        if not choices:
            raise LLMClientError("LLM returned an empty response.")

        choice = choices[0]
        raw_text = (choice.message.content or "").strip()
        finish_reason = getattr(choice, "finish_reason", None)

        if not raw_text:
            raise LLMClientError("LLM returned an empty response.")

        if finish_reason == "length":
            # The model hit max_completion_tokens before finishing the
            # JSON object — this is a truncated, unparseable response,
            # not a formatting mistake, so fail fast with a clear
            # message instead of letting a confusing JSON-parse error
            # surface downstream.
            logger.error(
                "Groq response was truncated at the token limit (%d tokens). "
                "Raise LLM_MAX_TOKENS if this recurs.",
                self._settings.llm_max_tokens,
            )
            raise LLMClientError(
                "The model's response was cut off before it finished. Please try again."
            )

        return raw_text
