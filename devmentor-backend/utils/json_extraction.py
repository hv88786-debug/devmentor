"""
Defensive JSON extraction from LLM text output.

Even when a prompt demands "JSON only", models occasionally wrap the
payload in a code fence or add a stray sentence. This utility isolates
the JSON object before parsing so a formatting slip doesn't surface as
a 500 to the client.
"""

import json
import re
from typing import Any


class LLMJsonParseError(ValueError):
    """Raised when the model's output cannot be parsed as valid JSON."""


_FENCE_RE = re.compile(r"```(?:json)?\s*(.*?)\s*```", re.DOTALL | re.IGNORECASE)


def extract_json_object(raw_text: str) -> dict[str, Any]:
    """
    Extract and parse a single top-level JSON object from raw LLM text.

    Tries, in order:
      1. Parsing the trimmed text as-is.
      2. Pulling the contents out of a ```json ... ``` fence.
      3. Slicing from the first '{' to the matching last '}'.
    """
    if not raw_text or not raw_text.strip():
        raise LLMJsonParseError("Empty response from model.")

    candidates = [raw_text.strip()]

    fence_match = _FENCE_RE.search(raw_text)
    if fence_match:
        candidates.append(fence_match.group(1).strip())

    first_brace = raw_text.find("{")
    last_brace = raw_text.rfind("}")
    if first_brace != -1 and last_brace != -1 and last_brace > first_brace:
        candidates.append(raw_text[first_brace : last_brace + 1].strip())

    last_error: Exception | None = None
    for candidate in candidates:
        try:
            parsed = json.loads(candidate)
        except json.JSONDecodeError as exc:
            last_error = exc
            continue
        if isinstance(parsed, dict):
            return parsed
        last_error = ValueError("Top-level JSON value was not an object.")

    raise LLMJsonParseError(
        f"Could not parse a JSON object from the model's response: {last_error}"
    )
