import logging
from fastapi import APIRouter, HTTPException

from app.schemas.requests import PriorityRequest
from app.shared import get_models

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/priority")
async def predict_priority(request: PriorityRequest):
    """
    Predict the priority/urgency level of a complaint.

    Returns priority level (LOW/MEDIUM/HIGH/CRITICAL), score, explanation,
    and urgency indicators.
    """
    try:
        models = get_models()
        scorer = models.get("priority_scorer")

        if not scorer:
            raise HTTPException(status_code=503, detail="Priority scorer not loaded")

        result = scorer.predict_priority(
            request.title, request.text, request.category
        )

        logger.info(
            f"Priority result: {result['priority']} (score: {result['score']:.2f})"
        )

        return result

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Priority prediction error: {str(e)}")
        raise HTTPException(
            status_code=500, detail=f"Priority prediction failed: {str(e)}"
        )
