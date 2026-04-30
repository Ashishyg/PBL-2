"""
scoring.py — Lead Scoring Logic
Evidence-weighted scoring mechanism that produces authentic, differentiated scores.
"""


def calculate_score(analysis: dict) -> dict:
    """
    Calculate lead score based on analysis results with confidence weighting.
    
    The scoring uses confidence levels from the LLM to weight signals,
    producing realistic scores that vary meaningfully between companies.
    
    Max possible score: 100
    Typical range: 25–85 for most companies
    
    Args:
        analysis: dict with hiring_trend, growth_signal, funding_status,
                  hiring_confidence, growth_confidence, funding_recency,
                  market_position, etc.
    
    Returns:
        dict with score, category, and breakdown.
    """
    score = 0
    breakdown = {}

    # --- Hiring Score (max 25) ---
    # Base: High=25, Medium=12, Low=4
    # Weighted by confidence (1-10 scale → 0.3-1.0 multiplier)
    hiring = analysis.get("hiring_trend", "Low").strip().title()
    hiring_conf = analysis.get("hiring_confidence", 5)
    conf_multiplier = 0.3 + (hiring_conf / 10) * 0.7  # Range: 0.3 to 1.0

    if hiring == "High":
        raw = 25
    elif hiring == "Medium":
        raw = 12
    else:
        raw = 4

    hiring_score = round(raw * conf_multiplier)
    breakdown["hiring"] = hiring_score
    score += hiring_score

    # --- Growth Score (max 25) ---
    growth = analysis.get("growth_signal", "Low").strip().title()
    growth_conf = analysis.get("growth_confidence", 5)
    conf_multiplier = 0.3 + (growth_conf / 10) * 0.7

    if growth == "High":
        raw = 25
    elif growth == "Medium":
        raw = 12
    else:
        raw = 4

    growth_score = round(raw * conf_multiplier)
    breakdown["growth"] = growth_score
    score += growth_score

    # --- Funding Score (max 20) ---
    # Weighted by recency: Recent=20, Past=12, None=0
    funding = analysis.get("funding_status", "Unknown").strip().title()
    recency = analysis.get("funding_recency", "None").strip().title()

    if funding == "Funded":
        if recency == "Recent":
            funding_score = 20
        elif recency == "Past":
            funding_score = 12
        else:
            funding_score = 15
    elif funding == "Bootstrapped":
        funding_score = 5  # Self-funded companies are still viable leads
    else:
        funding_score = 0

    breakdown["funding"] = funding_score
    score += funding_score

    # --- Market Position Score (max 15) ---
    position = analysis.get("market_position", "Challenger").strip().title()
    position_scores = {
        "Leader": 15,
        "Challenger": 10,
        "Emerging": 7,
        "Niche": 5
    }
    position_score = position_scores.get(position, 7)
    breakdown["position"] = position_score
    score += position_score

    # --- Opportunity Score (max 15) ---
    # Composite: Strong if multiple positive signals align
    positive_signals = 0
    if hiring == "High":
        positive_signals += 1
    if growth == "High":
        positive_signals += 1
    if funding == "Yes":
        positive_signals += 1
    if position in ["Leader", "Challenger"]:
        positive_signals += 1

    if positive_signals >= 3:
        opp_score = 15
    elif positive_signals == 2:
        opp_score = 10
    elif positive_signals == 1:
        opp_score = 5
    else:
        opp_score = 2

    breakdown["opportunity"] = opp_score
    score += opp_score

    # --- Cap at 100 ---
    score = min(score, 100)

    # --- Classification ---
    if score > 70:
        category = "High Value Lead"
    elif score >= 40:
        category = "Medium Lead"
    else:
        category = "Low Lead"

    return {
        "score": score,
        "category": category,
        "breakdown": breakdown
    }


if __name__ == "__main__":
    # Test with different scenarios
    scenarios = [
        {
            "name": "Strong lead (e.g., OpenAI)",
            "data": {
                "hiring_trend": "High", "hiring_confidence": 8,
                "growth_signal": "High", "growth_confidence": 9,
                "funding_status": "Funded", "funding_recency": "Recent",
                "market_position": "Leader"
            }
        },
        {
            "name": "Average lead",
            "data": {
                "hiring_trend": "Medium", "hiring_confidence": 5,
                "growth_signal": "Medium", "growth_confidence": 6,
                "funding_status": "Bootstrapped", "funding_recency": "None",
                "market_position": "Challenger"
            }
        },
        {
            "name": "Weak lead",
            "data": {
                "hiring_trend": "Low", "hiring_confidence": 3,
                "growth_signal": "Low", "growth_confidence": 4,
                "funding_status": "Unknown", "funding_recency": "None",
                "market_position": "Niche"
            }
        },
    ]

    for s in scenarios:
        result = calculate_score(s["data"])
        print(f"{s['name']}: Score={result['score']}, Category={result['category']}, Breakdown={result['breakdown']}")
