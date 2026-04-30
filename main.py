"""
main.py — Controller Module
Orchestrates the full lead intelligence pipeline:
Input → Data Fetch → LLM Analysis → Scoring → Database Storage → Output
"""

from data_fetch import fetch_company_data
from analysis import analyze_company
from scoring import calculate_score
from database import save_lead, delete_leads_by_company


def analyze_lead(company_name: str, save_to_db: bool = True, username: str = None) -> dict:
    """
    Run the full lead intelligence pipeline for a company.
    Always performs a fresh analysis — deletes any previous results for consistency.
    
    Args:
        company_name: Name of the company to analyze.
        save_to_db: Whether to save results to MongoDB.
        username: Username of the logged-in user.
    
    Returns:
        dict with all analysis results.
    """
    # Standardize company name to avoid case sensitivity issues
    company_name = company_name.strip().title()

    # Step 1: Fetch real-time data
    raw_data = fetch_company_data(company_name)

    # Step 2: Analyze with LLM
    analysis = analyze_company(company_name, raw_data["text"])

    # Step 3: Calculate score
    score_result = calculate_score(analysis)

    # Step 4: Build result
    result = {
        "company": company_name,
        "analysis": analysis,
        "score": score_result["score"],
        "category": score_result["category"],
        "breakdown": score_result["breakdown"],
        "sources": raw_data.get("sources", []),
        "raw_data_text": raw_data.get("text", "")
    }

    # Step 5: Delete old entries & store fresh result in database
    if save_to_db:
        try:
            # Remove any previous analyses for this company by this user
            delete_leads_by_company(company_name, username)
            
            doc_id = save_lead(
                company=company_name,
                analysis=analysis,
                score=score_result["score"],
                category=score_result["category"],
                username=username
            )
            result["db_id"] = doc_id
        except ConnectionError:
            result["db_error"] = "Could not save to MongoDB. Results displayed but not stored."

    return result


if __name__ == "__main__":
    import json
    result = analyze_lead("OpenAI", save_to_db=False)
    print(json.dumps(result, indent=2))

