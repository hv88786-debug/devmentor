"""
Blueprint routes.

Thin HTTP layer: rate-limit, validate input (via Pydantic), delegate
to the service layer, translate service errors into HTTP responses.
"""

import logging

from fastapi import APIRouter, Depends, HTTPException, Request, status

from schemas.blueprint_request import BlueprintRequest
from schemas.blueprint_response import BlueprintResponse
from services.blueprint_service import (
    BlueprintGenerationError,
    BlueprintService,
    get_blueprint_service,
)
from utils.rate_limiter import blueprint_rate_limit, limiter

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/blueprint", tags=["blueprint"])


@router.post(
    "/generate",
    response_model=BlueprintResponse,
    response_model_by_alias=True,
    status_code=status.HTTP_200_OK,
    summary="Generate a full development blueprint for a project idea",
)
@limiter.limit(blueprint_rate_limit)
def generate_blueprint(
    request: Request,
    payload: BlueprintRequest,
    service: BlueprintService = Depends(get_blueprint_service),
) -> BlueprintResponse:
    try:
        return service.generate_blueprint(payload)
    except BlueprintGenerationError as exc:
        logger.warning("Blueprint generation failed: %s", exc)
        status_code = (
            status.HTTP_503_SERVICE_UNAVAILABLE
            if exc.retryable
            else status.HTTP_500_INTERNAL_SERVER_ERROR
        )
        raise HTTPException(status_code=status_code, detail=str(exc)) from exc
