"""
data_fetch.py — Tavily API Integration
Fetches real-time company data using Tavily search API.
"""

import os
from tavily import TavilyClient
from dotenv import load_dotenv

load_dotenv()


def fetch_company_data(company_name: str) -> dict:
    """
    Fetch real-time company information using Tavily API.
    
    Args:
        company_name: Name of the company to research.
    
    Returns:
        dict with keys:
            - text: Combined text from top search results
            - sources: List of source URLs
            - raw_results: Full result objects
    """
    api_key = os.getenv("TAVILY_API_KEY")
    if not api_key:
        raise ValueError("TAVILY_API_KEY is not set in environment variables.")

    client = TavilyClient(api_key=api_key)

    query = f"{company_name} company hiring growth funding news"

    try:
        response = client.search(
            query=query,
            search_depth="basic",
            max_results=5,
            include_answer=True
        )

        results = response.get("results", [])

        # Combine content from top results into a single text block
        combined_text_parts = []
        sources = []

        for result in results[:5]:
            title = result.get("title", "")
            content = result.get("content", "")
            url = result.get("url", "")

            combined_text_parts.append(f"Title: {title}\nContent: {content}\n")
            if url:
                sources.append(url)

        combined_text = "\n---\n".join(combined_text_parts)

        # Include Tavily's AI-generated answer if available
        ai_answer = response.get("answer", "")
        if ai_answer:
            combined_text = f"AI Summary: {ai_answer}\n\n---\n\n{combined_text}"

        return {
            "text": combined_text,
            "sources": sources,
            "raw_results": results,
            "query": query
        }

    except Exception as e:
        raise RuntimeError(f"Failed to fetch data from Tavily: {str(e)}")


if __name__ == "__main__":
    # Quick test
    result = fetch_company_data("OpenAI")
    print(f"Fetched {len(result['sources'])} sources")
    print(f"Text length: {len(result['text'])} chars")
    print(f"Sources: {result['sources']}")
