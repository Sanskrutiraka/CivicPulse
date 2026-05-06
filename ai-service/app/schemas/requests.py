from pydantic import BaseModel, Field
from typing import Optional


class ClassifyRequest(BaseModel):
    text: str = Field(..., min_length=10, description="Complaint description text")
    title: str = Field(..., min_length=5, description="Complaint title")


class PriorityRequest(BaseModel):
    text: str = Field(..., min_length=10, description="Complaint description text")
    title: str = Field(..., min_length=5, description="Complaint title")
    category: Optional[str] = Field(None, description="Category (from classification)")


class DuplicateRequest(BaseModel):
    text: str = Field(..., min_length=10, description="Complaint description text")
    title: str = Field(..., min_length=5, description="Complaint title")
    top_k: int = Field(5, ge=1, le=20, description="Number of similar results to return")
