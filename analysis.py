"""
analysis.py — LLM Analysis Module
Sends collected company data to Groq LLM and extracts structured insights.
"""

import os
import json
import re
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

# System prompt for structured analysis — designed for nuanced, realistic output
SYSTEM_PROMPT = """You are a strict, data-driven business intelligence analyst evaluating companies as potential B2B sales leads.

Analyze the provided company data OBJECTIVELY based ONLY on the evidence present. Do NOT assume or inflate signals.

You MUST respond ONLY with a valid JSON object in this exact format:
{
    "industry": "e.g., Enterprise Software, FinTech, Healthcare",
    "estimated_employees": "e.g., 10-50, 100-500, 1000+",
    "headquarters": "e.g., San Francisco, CA or London, UK",
    "hiring_trend": "High" or "Medium" or "Low",
    "hiring_details": "1 sentence explanation with facts",
    "hiring_confidence": 1-10,
    "growth_signal": "High" or "Medium" or "Low",
    "growth_details": "1 sentence explanation with facts",
    "growth_confidence": 1-10,
    "funding_status": "Funded" or "Bootstrapped" or "Unknown",
    "funding_recency": "Recent" or "Past" or "None",
    "funding_details": "1 sentence explanation with facts (e.g. raised $10M Series A)",
    "market_position": "Leader" or "Challenger" or "Emerging" or "Niche",
    "position_details": "1 sentence explanation of their market stance",
    "key_insight": "1-2 line factual insight about the company's current state",
    "business_opportunity": "1 specific, realistic line about what you could sell to this company",
    "suggested_outreach": "1 actionable, specific outreach strategy",
    "competitors": ["Competitor A", "Competitor B", "Competitor C"]
}

STRICT EVALUATION RULES:
- hiring_trend "High": ONLY if there is clear evidence of aggressive hiring (50+ open roles, new offices, team doubling). Most companies are "Medium".
- hiring_confidence: How confident you are in your hiring assessment (1=guessing, 10=strong evidence)
- growth_signal "High": ONLY if there is concrete evidence of rapid revenue/user growth (>30% YoY). Most companies are "Medium".
- growth_confidence: How confident you are in your growth assessment (1=guessing, 10=strong evidence)
- funding_status "Funded": ONLY if there is clear evidence of venture capital, private equity, or grant funding with specific amounts.
- funding_status "Bootstrapped": If the company is self-funded or revenue-funded with no external investment.
- funding_status "Unknown": If no funding information is available.
- funding_recency: "Recent" = last 6 months, "Past" = 6-18 months, "None" = no funding info
- market_position: Assess honestly based on evidence, not brand recognition alone.
- Do NOT inflate assessments. If data is limited, default to "Medium" or "Low".
- Keep *_details fields to exactly 1 concise, factual sentence based ONLY on the evidence.
- Be specific in insights — mention actual numbers, products, or events when available.
- "competitors" MUST be a JSON array of up to 3 competitor names.

Return ONLY the JSON object, nothing else."""


def analyze_company(company_name: str, company_data: str) -> dict:
    """
    Analyze company data using Groq LLM and return structured insights.
    
    Args:
        company_name: Name of the company.
        company_data: Raw text data collected about the company.
    
    Returns:
        dict with structured analysis fields.
    """
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY is not set in environment variables.")

    client = Groq(api_key=api_key)

    user_prompt = f"""Analyze the following data about "{company_name}" and provide your OBJECTIVE structured assessment.
Be strict and evidence-based. Do not inflate signals without clear evidence.

{company_data}"""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.2,
            max_tokens=600
        )

        raw_response = response.choices[0].message.content.strip()

        # Parse the JSON response
        analysis = _parse_llm_response(raw_response)
        return analysis

    except Exception as e:
        raise RuntimeError(f"LLM analysis failed: {str(e)}")


def _parse_llm_response(response_text: str) -> dict:
    """
    Parse LLM response into a structured dictionary.
    Handles potential formatting issues in LLM output.
    """
    # Try direct JSON parsing first
    try:
        result = json.loads(response_text)
        return _validate_analysis(result)
    except json.JSONDecodeError:
        pass

    # Try extracting JSON from markdown code blocks
    json_match = re.search(r'```(?:json)?\s*\n?(.*?)\n?```', response_text, re.DOTALL)
    if json_match:
        try:
            result = json.loads(json_match.group(1).strip())
            return _validate_analysis(result)
        except json.JSONDecodeError:
            pass

    # Try finding JSON object pattern in the text
    json_match = re.search(r'\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}', response_text, re.DOTALL)
    if json_match:
        try:
            result = json.loads(json_match.group(0))
            return _validate_analysis(result)
        except json.JSONDecodeError:
            pass

    # Fallback: return default structure
    return _default_analysis()


def _validate_analysis(data: dict) -> dict:
    """Validate and normalize the analysis dictionary."""
    valid_trends = ["High", "Medium", "Low"]
    valid_funding = ["Funded", "Bootstrapped", "Unknown"]
    valid_recency = ["Recent", "Past", "None"]
    valid_position = ["Leader", "Challenger", "Emerging", "Niche"]

    hiring = data.get("hiring_trend", "Medium").strip().title()
    growth = data.get("growth_signal", "Medium").strip().title()
    funding = data.get("funding_status", "Unknown").strip().title()
    recency = data.get("funding_recency", "None").strip().title()
    position = data.get("market_position", "Challenger").strip().title()

    # Clamp confidence values
    hiring_conf = max(1, min(10, int(data.get("hiring_confidence", 5))))
    growth_conf = max(1, min(10, int(data.get("growth_confidence", 5))))

    return {
        "hiring_trend": hiring if hiring in valid_trends else "Medium",
        "hiring_details": data.get("hiring_details", "No clear hiring details found in the available data."),
        "hiring_confidence": hiring_conf,
        "growth_signal": growth if growth in valid_trends else "Medium",
        "growth_details": data.get("growth_details", "Insufficient data to determine specific growth metrics."),
        "growth_confidence": growth_conf,
        "funding_status": funding if funding in valid_funding else "Unknown",
        "funding_recency": recency if recency in valid_recency else "None",
        "funding_details": data.get("funding_details", "No specific recent funding rounds logged."),
        "market_position": position if position in valid_position else "Challenger",
        "position_details": data.get("position_details", "Operating steadily within their established market tier."),
        "industry": data.get("industry", "Unknown Industry"),
        "estimated_employees": data.get("estimated_employees", "Unknown Size"),
        "headquarters": data.get("headquarters", "Unknown Location"),
        "key_insight": data.get("key_insight", "No specific insight available."),
        "business_opportunity": data.get("business_opportunity", "General business engagement."),
        "suggested_outreach": data.get("suggested_outreach", "Standard professional outreach recommended."),
        "competitors": data.get("competitors", [])
    }


def _default_analysis() -> dict:
    """Return a default analysis when LLM output can't be parsed."""
    return {
        "hiring_trend": "Medium",
        "hiring_details": "No clear hiring details found.",
        "hiring_confidence": 3,
        "growth_signal": "Medium",
        "growth_details": "Insufficient data to determine specific growth.",
        "growth_confidence": 3,
        "funding_status": "Unknown",
        "funding_recency": "None",
        "funding_details": "No specific funding rounds logged.",
        "market_position": "Challenger",
        "position_details": "Operating steadily within current tier.",
        "industry": "Unknown Industry",
        "estimated_employees": "Unknown Size",
        "headquarters": "Unknown Location",
        "key_insight": "Unable to extract detailed insights. Manual review recommended.",
        "business_opportunity": "General business engagement opportunity.",
        "suggested_outreach": "Standard professional outreach recommended.",
        "competitors": []
    }


if __name__ == "__main__":
    # Quick test
    test_data = "OpenAI is hiring aggressively, recently raised $6B in funding, and is experiencing rapid growth in the AI market."
    result = analyze_company("OpenAI", test_data)
    print(json.dumps(result, indent=2))
