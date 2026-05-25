import logging
from fastapi import APIRouter, HTTPException

from app.schemas.requests import DuplicateRequest
from app.shared import get_models

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/detect-duplicates")
async def detect_duplicates(request: DuplicateRequest):
    """
    Detect potential duplicate complaints using semantic similarity.

    Returns whether duplicates were found and the top-k similar matches.
    """
    try:
        models = get_models()
        detector = models.get("duplicate_detector")

        if not detector:
            raise HTTPException(
                status_code=503, detail="Duplicate detector not loaded"
            )

        result = detector.detect_duplicates(
            request.title, request.text, request.top_k
        )

        # Also add this complaint to the index for future comparisons
        import uuid
        temp_id = str(uuid.uuid4())
        detector.add_complaint(temp_id, request.title, request.text)

        logger.info(
            f"Duplicate detection: found={result['hasDuplicate']}, "
            f"matches={len(result['matches'])}, "
            f"store_size={detector.get_store_size()}"
        )

        return result

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Duplicate detection error: {str(e)}")
        raise HTTPException(
            status_code=500, detail=f"Duplicate detection failed: {str(e)}"
        )
