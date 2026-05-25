import logging
from fastapi import APIRouter, HTTPException

from app.schemas.requests import ClassifyRequest
from app.shared import get_models

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/classify")
async def classify_complaint(request: ClassifyRequest):
    """
    Classify a complaint into a category using NLP zero-shot classification.

    Returns category, confidence score, keywords, explanation, and suggested department.
    """
    try:
        models = get_models()
        classifier = models.get("classifier")

        if not classifier:
            raise HTTPException(status_code=503, detail="Classifier model not loaded")

        result = classifier.classify(request.title, request.text)

        logger.info(
            f"Classification result: {result['category']} "
            f"(confidence: {result['confidence']:.2%})"
        )

        return result

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Classification error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Classification failed: {str(e)}")
