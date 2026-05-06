import logging
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import threading

logger = logging.getLogger(__name__)

DUPLICATE_THRESHOLD = 0.75


class DuplicateDetectorModel:
    """
    Semantic similarity-based duplicate detection using sentence-transformers.
    Maintains an in-memory index of complaint embeddings.
    """

    def __init__(self):
        logger.info("Loading sentence-transformers model for duplicate detection...")
        self.model = SentenceTransformer("all-MiniLM-L6-v2")
        self.embeddings_store = {}  # grievance_id -> (embedding, title)
        self.lock = threading.Lock()
        logger.info("Duplicate detector loaded successfully")

    def add_complaint(self, grievance_id: str, title: str, text: str):
        """Add a complaint to the embeddings store for future comparisons."""
        combined = f"{title}. {text}"
        embedding = self.model.encode([combined])[0]

        with self.lock:
            self.embeddings_store[grievance_id] = (embedding, title)

        logger.debug(f"Added complaint {grievance_id} to duplicate index (total: {len(self.embeddings_store)})")

    def detect_duplicates(self, title: str, text: str, top_k: int = 5) -> dict:
        """
        Find similar complaints using cosine similarity.

        Returns:
            dict with hasDuplicate and matches
        """
        combined = f"{title}. {text}"
        query_embedding = self.model.encode([combined])[0]

        matches = []

        with self.lock:
            if not self.embeddings_store:
                return {"hasDuplicate": False, "matches": []}

            ids = list(self.embeddings_store.keys())
            stored_embeddings = np.array([self.embeddings_store[gid][0] for gid in ids])

            # Compute cosine similarities
            similarities = cosine_similarity([query_embedding], stored_embeddings)[0]

            # Get top-k matches above threshold
            sorted_indices = np.argsort(similarities)[::-1][:top_k]

            for idx in sorted_indices:
                sim_score = float(similarities[idx])
                if sim_score >= DUPLICATE_THRESHOLD:
                    gid = ids[idx]
                    matches.append({
                        "grievanceId": gid,
                        "similarityScore": round(sim_score, 4),
                        "title": self.embeddings_store[gid][1],
                    })

        has_duplicate = len(matches) > 0

        if has_duplicate:
            logger.info(f"Found {len(matches)} potential duplicates (top score: {matches[0]['similarityScore']:.2%})")

        return {
            "hasDuplicate": has_duplicate,
            "matches": matches,
        }

    def get_store_size(self) -> int:
        """Return number of complaints in the embeddings store."""
        return len(self.embeddings_store)
