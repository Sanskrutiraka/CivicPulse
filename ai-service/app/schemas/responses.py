from pydantic import BaseModel
from typing import List, Optional


class ClassifyResponse(BaseModel):
    category: str
    confidence: float
    keywords: List[str]
    explanation: str
    suggested_department: Optional[str] = None  # Changed to snake_case for Python

    class Config:
        # Allow camelCase aliases for Java compatibility
        populate_by_name = True

    def dict(self, **kwargs):
        """Override to use camelCase keys for Java service compatibility."""
        d = super().model_dump(**kwargs)
        return {
            "category": d["category"],
            "confidence": d["confidence"],
            "keywords": d["keywords"],
            "explanation": d["explanation"],
            "suggestedDepartment": d["suggested_department"],
        }


class PriorityResponse(BaseModel):
    priority: str
    score: float
    explanation: str
    urgency_indicators: List[str] = []

    def dict(self, **kwargs):
        d = super().model_dump(**kwargs)
        return {
            "priority": d["priority"],
            "score": d["score"],
            "explanation": d["explanation"],
            "urgencyIndicators": d["urgency_indicators"],
        }


class DuplicateMatch(BaseModel):
    grievance_id: str
    similarity_score: float
    title: str

    def dict(self, **kwargs):
        d = super().model_dump(**kwargs)
        return {
            "grievanceId": d["grievance_id"],
            "similarityScore": d["similarity_score"],
            "title": d["title"],
        }


class DuplicateResponse(BaseModel):
    has_duplicate: bool
    matches: List[DuplicateMatch] = []

    def dict(self, **kwargs):
        d = super().model_dump(**kwargs)
        return {
            "hasDuplicate": d["has_duplicate"],
            "matches": [m.dict() for m in self.matches],
        }
