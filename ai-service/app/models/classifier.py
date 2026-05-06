import logging
from transformers import pipeline

logger = logging.getLogger(__name__)

# Department mapping: category → suggested department
CATEGORY_DEPARTMENT_MAP = {
    "Roads & Infrastructure": "Public Works Department",
    "Water Supply": "Water Resources Department",
    "Electricity": "Power & Energy Department",
    "Sanitation & Waste": "Municipal Corporation",
    "Public Safety": "Police Department",
    "Healthcare": "Health Department",
    "Education": "Education Department",
    "Transport": "Transport Department",
    "Housing": "Housing & Urban Development",
    "Environment": "Environment Department",
    "Tax & Revenue": "Revenue Department",
    "Social Welfare": "Social Welfare Department",
    "Corruption": "Anti-Corruption Bureau",
    "Noise Pollution": "Environment Department",
    "Other": "General Administration",
}

CATEGORIES = list(CATEGORY_DEPARTMENT_MAP.keys())


class ClassifierModel:
    """Zero-shot text classification using transformers pipeline."""

    def __init__(self):
        logger.info("Loading zero-shot classification model...")
        # Using a smaller, faster model suitable for CPU
        self.classifier = pipeline(
            "zero-shot-classification",
            model="facebook/bart-large-mnli",
            device=-1,  # CPU
        )
        logger.info("Classifier model loaded successfully")

    def classify(self, title: str, text: str) -> dict:
        """
        Classify a complaint into a category using zero-shot classification.

        Returns:
            dict with category, confidence, keywords, explanation, suggestedDepartment
        """
        combined_text = f"{title}. {text}"

        # Run zero-shot classification
        result = self.classifier(
            combined_text,
            candidate_labels=CATEGORIES,
            multi_label=False,
        )

        top_category = result["labels"][0]
        top_confidence = round(result["scores"][0], 4)

        # Extract keywords (simple approach: important words from the text)
        keywords = self._extract_keywords(combined_text)

        # Build explanation
        top_3 = list(zip(result["labels"][:3], result["scores"][:3]))
        explanation = f"Classified as '{top_category}' with {top_confidence:.1%} confidence. "
        explanation += "Top 3 categories: " + ", ".join(
            [f"{cat} ({score:.1%})" for cat, score in top_3]
        )

        suggested_dept = CATEGORY_DEPARTMENT_MAP.get(top_category, "General Administration")

        return {
            "category": top_category,
            "confidence": top_confidence,
            "keywords": keywords,
            "explanation": explanation,
            "suggestedDepartment": suggested_dept,
        }

    def _extract_keywords(self, text: str, max_keywords: int = 5) -> list:
        """Extract important keywords from text using TF-based approach."""
        import re
        from collections import Counter

        # Common stop words
        stop_words = {
            "the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
            "have", "has", "had", "do", "does", "did", "will", "would", "could",
            "should", "may", "might", "shall", "can", "need", "dare", "ought",
            "used", "to", "of", "in", "for", "on", "with", "at", "by", "from",
            "as", "into", "through", "during", "before", "after", "above", "below",
            "between", "out", "off", "over", "under", "again", "further", "then",
            "once", "here", "there", "when", "where", "why", "how", "all", "both",
            "each", "few", "more", "most", "other", "some", "such", "no", "nor",
            "not", "only", "own", "same", "so", "than", "too", "very", "just",
            "because", "but", "and", "or", "if", "while", "about", "it", "its",
            "my", "our", "your", "his", "her", "their", "this", "that", "these",
            "those", "i", "me", "we", "you", "he", "she", "they", "them", "what",
            "which", "who", "whom", "am", "up", "also", "please", "complaint",
        }

        words = re.findall(r'\b[a-zA-Z]{3,}\b', text.lower())
        filtered = [w for w in words if w not in stop_words]
        counter = Counter(filtered)
        return [word for word, _ in counter.most_common(max_keywords)]
