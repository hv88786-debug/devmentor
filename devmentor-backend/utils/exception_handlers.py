"""
Global exception handlers.

Two problems fixed here:
  1. FastAPI's default 422 body is `{"detail": [{...}, ...]}` — a list
     of validation-error objects. The frontend's `ApiError` expects
     `detail` to be a string, so it rendered badly. This flattens it
     to `{"detail": "field: message"}`.
  2. Anything unhandled (or any internal exception text/stack trace)
     must never reach the client — it's logged server-side only and
     the client gets a generic, safe message instead.
"""

import logging

from fastapi import Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

logger = logging.getLogger(__name__)


async def request_validation_exception_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    errors = exc.errors()
    if errors:
        first = errors[0]
        field = ".".join(str(p) for p in first.get("loc", []) if p != "body")
        message = first.get("msg", "Invalid request.")
        detail = f"{field}: {message}" if field else message
    else:
        detail = "Invalid request."

    logger.warning("Validation error on %s: %s", request.url.path, errors)
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": detail},
    )


async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled exception on %s: %s", request.url.path, exc)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected error occurred. Please try again."},
    )
