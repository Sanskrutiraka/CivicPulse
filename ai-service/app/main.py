from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.routers import classify, priority, duplicates
from app.models.classifier import ClassifierModel
from app.models.priority_scorer import PriorityScorerModel
from app.models.duplicate_detector import DuplicateDetectorModel

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global model instances
models = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load models on startup, cleanup on shutdown."""
    logger.info("🚀 Loading AI models...")

    logger.info("  → Loading classifier model...")
    models["classifier"] = ClassifierModel()
    logger.info("  ✅ Classifier loaded")

    logger.info("  → Loading priority scorer...")
    models["priority_scorer"] = PriorityScorerModel()
    logger.info("  ✅ Priority scorer loaded")

    logger.info("  → Loading duplicate detector...")
    models["duplicate_detector"] = DuplicateDetectorModel()
    logger.info("  ✅ Duplicate detector loaded")

    logger.info("🎯 All AI models loaded successfully!")
    yield
    logger.info("Shutting down AI service...")
    models.clear()


app = FastAPI(
    title="CivicPulse+ AI Service",
    description="NLP-based complaint classification, priority scoring, and duplicate detection",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(classify.router, prefix="/api/ai", tags=["Classification"])
app.include_router(priority.router, prefix="/api/ai", tags=["Priority"])
app.include_router(duplicates.router, prefix="/api/ai", tags=["Duplicates"])


@app.get("/api/ai/health")
async def health_check():
    return {
        "status": "healthy",
        "models_loaded": list(models.keys()),
        "service": "civicpulse-ai",
        "version": "1.0.0",
    }


def get_models():
    return models
