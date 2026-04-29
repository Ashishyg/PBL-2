"""
premium_features.py — Premium Features Module
Handles Contact Discovery, Automated Outreach Generation, and Smart Recommendations.
"""

import os
import re
from tavily import TavilyClient
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

def discover_contacts(company_name: str) -> dict:
    """
    Search for official email contacts and website using Tavily API.
    Ensure only publicly available data is returned.
    """
    api_key = os.getenv("TAVILY_API_KEY")
    if not api_key:
        raise ValueError("TAVILY_API_KEY is not set.")

    client = TavilyClient(api_key=api_key)
    query = f'"{company_name}" official email contact website'

    try:
        response = client.search(
            query=query,
            search_depth="advanced",
            max_results=5,
            include_answer=False
        )

        results = response.get("results", [])
        combined_text = " ".join([r.get("content", "") for r in results])
        
        # Regex to find email addresses
        email_pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
        emails = list(set(re.findall(email_pattern, combined_text)))
        
        # Filter out some common non-company emails if needed, but for now just return them
        # Try to find a website from the domain of the email if present, or from the search results
        websites = list(set([r.get("url", "") for r in results if company_name.lower() in r.get("url", "").lower()]))
        primary_website = websites[0] if websites else None

        return {
            "emails": emails[:5],  # Limit to 5
            "website": primary_website
        }

    except Exception as e:
        print(f"Contact discovery failed: {e}")
        return {"emails": [], "website": None}

def generate_outreach_email(company_name: str, analysis: dict) -> dict:
    """
    Generate a personalized outreach email based on the analysis.
    """
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY is not set.")

    client = Groq(api_key=api_key)
    
    prompt = f"""
    Write a professional and concise B2B outreach email to {company_name}.
    Use the following insights to personalize the email:
    - Hiring trend: {analysis.get('hiring_trend')} ({analysis.get('hiring_details')})
    - Growth signal: {analysis.get('growth_signal')} ({analysis.get('growth_details')})
    - Funding: {analysis.get('funding_status')} ({analysis.get('funding_details')})
    - Key Insight: {analysis.get('key_insight')}
    - Suggested pitch: {analysis.get('business_opportunity')}
    
    The email must have a compelling subject line. 
    Format the output exactly like this:
    SUBJECT: <subject_line>
    BODY:
    <email_body>
    """
    
    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=300
        )
        
        text = response.choices[0].message.content.strip()
        
        subject = ""
        body = text
        if "SUBJECT:" in text and "BODY:" in text:
            parts = text.split("BODY:")
            subject = parts[0].replace("SUBJECT:", "").strip()
            body = parts[1].strip()
            
        return {
            "subject": subject,
            "body": body
        }
    except Exception as e:
        print(f"Failed to generate outreach: {e}")
        return {"subject": "Exploring Synergies", "body": "Failed to generate AI email."}
        
def generate_smart_recommendations(company_name: str, analysis: dict) -> dict:
    """
    Generate best service to offer and timing based on analysis.
    """
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY is not set.")

    client = Groq(api_key=api_key)
    
    prompt = f"""
    Based on the following data for {company_name}, recommend the best service to offer and the ideal timing to approach them.
    - Hiring trend: {analysis.get('hiring_trend')}
    - Growth signal: {analysis.get('growth_signal')}
    - Funding: {analysis.get('funding_status')} ({analysis.get('funding_recency')})
    - Market Position: {analysis.get('market_position')}
    
    Format the output as two short sentences:
    SERVICE: <best service/product category to pitch>
    TIMING: <why now is or isn't the best time, and when to approach>
    """
    
    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.5,
            max_tokens=150
        )
        
        text = response.choices[0].message.content.strip()
        
        service = "General business solutions"
        timing = "Reach out when appropriate"
        
        for line in text.splitlines():
            if line.startswith("SERVICE:"):
                service = line.replace("SERVICE:", "").strip()
            elif line.startswith("TIMING:"):
                timing = line.replace("TIMING:", "").strip()
                
        return {
            "recommended_service": service,
            "timing": timing
        }
    except Exception as e:
        print(f"Failed to generate recommendations: {e}")
        return {"recommended_service": "General Services", "timing": "Reach out soon"}
