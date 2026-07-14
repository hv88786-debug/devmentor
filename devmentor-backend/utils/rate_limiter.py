"""
Rate limiting.

`RATE_LIMIT_PER_MINUTE` existed in settings but nothing enforced it —
requests were unbounded. This wires up slowapi with an IP-based key
so `POST /api/blueprint/generate` (the only endpoint that calls the
LLM) is actually throttled.
"""

from slowapi import Limiter
from slowapi.util import get_remote_address

from utils.config import get_settings

limiter = Limiter(key_func=get_remote_address)


def _blueprint_rate_limit() -> str:
    settings = get_settings()
    return f"{settings.rate_limit_per_minute}/minute"


# slowapi's @limiter.limit() decorator accepts either a literal string
# or a zero-arg callable, so the limit stays driven by settings/env
# instead of being hardcoded here.
blueprint_rate_limit = _blueprint_rate_limit
