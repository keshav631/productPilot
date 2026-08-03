from tavily import TavilyClient

from app.config import get_tavily_api_key

_client = None
TAVILY_MAX_QUERY_LENGTH = 400


def _get_client() -> TavilyClient | None:
    global _client
    api_key = get_tavily_api_key()
    if not api_key:
        return None
    if _client is None:
        _client = TavilyClient(api_key=api_key)
    return _client


def search_web(query: str, max_results: int = 5) -> list[dict]:
    """Search the web via Tavily and return concise result summaries.

    On any failure (missing key, network, rate limit, timeout), returns []
    so the research agent can continue with LLM-only reasoning.
    """
    cleaned_query = (query or "").strip()
    if not cleaned_query:
        return []

    if len(cleaned_query) > TAVILY_MAX_QUERY_LENGTH:
        cleaned_query = cleaned_query[:TAVILY_MAX_QUERY_LENGTH].rstrip()

    try:
        client = _get_client()
        if client is None:
            print("Tavily API key missing; skipping search")
            return []

        response = client.search(
            query=cleaned_query,
            max_results=max_results,
            include_answer=False,
            search_depth="basic",
        )
        results = []
        for item in response.get("results") or []:
            results.append(
                {
                    "title": (item.get("title") or "").strip(),
                    "url": (item.get("url") or "").strip(),
                    "content": (item.get("content") or "").strip(),
                }
            )
        return results
    except Exception as error:
        print(f"Tavily search failed: {error}")
        return []
