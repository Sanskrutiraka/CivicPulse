import logging
import re

logger = logging.getLogger(__name__)

# Urgency keyword dictionaries with weights
CRITICAL_KEYWORDS = {
    "death": 1.0, "dying": 1.0, "dead": 1.0, "fatal": 1.0,
    "emergency": 0.9, "urgent": 0.8, "immediately": 0.8,
    "collapse": 0.9, "collapsed": 0.9, "fire": 0.9,
    "flood": 0.9, "drowning": 1.0, "accident": 0.8,
    "explosion": 1.0, "gas leak": 0.95, "electrocution": 1.0,
    "epidemic": 0.95, "outbreak": 0.9, "contamination": 0.85,
    "danger": 0.8, "hazard": 0.8, "life-threatening": 1.0,
    "children": 0.7, "school": 0.6, "hospital": 0.7,
}

HIGH_KEYWORDS = {
    "broken": 0.5, "damaged": 0.5, "overflowing": 0.6,
    "sewage": 0.6, "no water": 0.7, "no electricity": 0.7,
    "power outage": 0.6, "pothole": 0.5, "unsafe": 0.7,
    "pollution": 0.5, "illegal": 0.6, "corruption": 0.6,
    "harassment": 0.7, "crime": 0.7, "theft": 0.6,
    "weeks": 0.4, "months": 0.5, "repeatedly": 0.5,
    "multiple complaints": 0.5, "ignored": 0.5,
}

# Category-based priority boost
CATEGORY_PRIORITY_BOOST = {
    "Public Safety": 0.3,
    "Healthcare": 0.25,
    "Corruption": 0.2,
    "Electricity": 0.15,
    "Water Supply": 0.15,
    "Environment": 0.1,
}


class PriorityScorerModel:
    """Hybrid priority scoring using keyword analysis + category boosting."""

    def __init__(self):
        logger.info("Priority scorer initialized (rule-based + keyword analysis)")

    def predict_priority(self, title: str, text: str, category: str = None) -> dict:
        """
        Predict priority using a hybrid rule-based approach.

        Returns:
            dict with priority, score, explanation, urgencyIndicators
        """
        combined = f"{title} {text}".lower()
        urgency_indicators = []
        score = 0.3  # Base score (medium-low)

        # Check critical keywords
        for keyword, weight in CRITICAL_KEYWORDS.items():
            if keyword in combined:
                score = max(score, weight)
                urgency_indicators.append(f"Critical keyword: '{keyword}'")

        # Check high-priority keywords
        for keyword, weight in HIGH_KEYWORDS.items():
            if keyword in combined:
                score = max(score, score + weight * 0.3)
                urgency_indicators.append(f"High-priority keyword: '{keyword}'")

        # Category boost
        if category and category in CATEGORY_PRIORITY_BOOST:
            boost = CATEGORY_PRIORITY_BOOST[category]
            score = min(1.0, score + boost)
            urgency_indicators.append(f"Category '{category}' priority boost: +{boost:.0%}")

        # Text length analysis (longer = more detailed = potentially more urgent)
        word_count = len(combined.split())
        if word_count > 200:
            score = min(1.0, score + 0.05)
            urgency_indicators.append("Detailed complaint (200+ words)")

        # Exclamation mark analysis
        exclamation_count = combined.count("!")
        if exclamation_count >= 3:
            score = min(1.0, score + 0.1)
            urgency_indicators.append(f"High urgency tone ({exclamation_count} exclamation marks)")

        # Determine priority level
        score = round(min(1.0, score), 4)
        if score >= 0.8:
            priority = "CRITICAL"
        elif score >= 0.6:
            priority = "HIGH"
        elif score >= 0.4:
            priority = "MEDIUM"
        else:
            priority = "LOW"

        # Build explanation
        explanation = f"Priority: {priority} (score: {score:.2f}). "
        if urgency_indicators:
            explanation += "Indicators: " + "; ".join(urgency_indicators[:5])
        else:
            explanation += "No specific urgency indicators detected."

        return {
            "priority": priority,
            "score": score,
            "explanation": explanation,
            "urgencyIndicators": urgency_indicators[:10],
        }
