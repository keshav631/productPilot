import json
import re
from pathlib import Path

from app.config import GROQ_MODEL, GROQ_TEMPERATURE
from app.services.groq_service import get_client
from app.state.product_state import ProductState
from app.tools.web_search import search_web

RESEARCH_MAX_TOKENS = 2048
QUERY_GEN_MAX_TOKENS = 512
MAX_QUERY_LENGTH = 80
MAX_QUERIES = 5
MAX_RESULTS_PER_QUERY = 4
MAX_MERGED_RESULTS = 12
MAX_SNIPPET_CHARS = 280
MAX_SEARCH_CONTEXT_CHARS = 4500

PROMPT_PATH = Path(__file__).resolve().parent.parent / "prompts" / "research_prompt.txt"

RESEARCH_KEYS = (
    "marketOverview",
    "industryTrends",
    "competitorInsights",
    "businessOpportunities",
    "potentialRisks",
)

QUERY_SYSTEM_PROMPT = """You are an expert Market Research Analyst.

Generate 4-5 concise web search queries that would help research the following startup idea.

Rules
- Maximum 60 characters per query.
- Queries should focus on competitors, market size, industry trends, opportunities, and risks.
- Do NOT repeat the full idea text.
- Prefer short, high-signal phrases a researcher would type into Google.

Return JSON only.

Example
{
  "queries": [
    "College ERP competitors",
    "Higher education ERP software",
    "Student management system trends",
    "AI adoption in universities",
    "Education SaaS market"
  ]
}
"""


def _load_research_prompt() -> str:
    return PROMPT_PATH.read_text(encoding="utf-8").strip()


def _extract_json(text: str) -> dict:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    return json.loads(cleaned)


def _fallback_search_queries(idea: str) -> list[str]:
    """Deterministic short queries if LLM query generation fails."""
    text = re.sub(r"\s+", " ", (idea or "").strip())
    lowered = text.lower()

    if "erp" in lowered and (
        "college" in lowered or "university" in lowered or "education" in lowered
    ):
        return [
            "College ERP competitors",
            "Higher education ERP software",
            "Student management system trends",
            "AI adoption in universities",
            "Education SaaS market",
        ]

    if "mental" in lowered and ("health" in lowered or "wellness" in lowered or "therap" in lowered):
        return [
            "AI mental health apps",
            "Digital therapy market trends",
            "Mental wellness chatbot competitors",
            "Teletherapy privacy regulations",
            "AI psychiatry tools",
        ]

    stop = {
        "i", "want", "to", "build", "an", "a", "the", "and", "or", "for", "with",
        "that", "helps", "help", "using", "use", "from", "into", "across", "their",
        "them", "this", "these", "those", "also", "can", "should", "would", "could",
        "powered", "based", "platform", "application", "app", "system", "students",
        "student", "where", "which", "who", "what", "when", "while", "about",
    }
    words = [
        w for w in re.findall(r"[A-Za-z0-9]+", text)
        if len(w) > 2 and w.lower() not in stop
    ]
    # Prefer distinctive nouns/phrases
    keywords = []
    for w in words:
        wl = w.lower()
        if wl not in {k.lower() for k in keywords}:
            keywords.append(w)
        if len(keywords) >= 8:
            break

    seed_a = " ".join(keywords[:3]) or "startup product"
    seed_b = " ".join(keywords[2:5]) or seed_a
    seed_a = seed_a[:40].strip()
    seed_b = seed_b[:40].strip()

    return validate_search_queries(
        [
            f"{seed_a} competitors",
            f"{seed_a} market trends",
            f"{seed_b} software",
            f"{seed_a} SaaS",
            f"{seed_b} opportunities",
        ]
    )


def validate_search_queries(queries: list[str] | None) -> list[str]:
    """Trim, dedupe, drop empties, enforce max length and count."""
    cleaned: list[str] = []
    seen: set[str] = set()

    for raw in queries or []:
        query = re.sub(r"\s+", " ", str(raw or "").strip())
        if not query:
            continue
        if len(query) > MAX_QUERY_LENGTH:
            query = query[:MAX_QUERY_LENGTH].rstrip()
        key = query.lower()
        if key in seen:
            continue
        seen.add(key)
        cleaned.append(query)
        if len(cleaned) >= MAX_QUERIES:
            break

    return cleaned


def generate_search_queries(idea: str) -> list[str]:
    """Use Groq to create concise market-research search queries."""
    client = get_client()
    try:
        completion = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": QUERY_SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": (
                        "Generate 4-5 concise web search queries for this startup idea.\n"
                        "Return JSON only with key `queries`.\n\n"
                        f"Idea:\n{idea.strip()}"
                    ),
                },
            ],
            temperature=GROQ_TEMPERATURE,
            max_tokens=QUERY_GEN_MAX_TOKENS,
            response_format={"type": "json_object"},
        )
        content = completion.choices[0].message.content or ""
        raw = _extract_json(content)
        queries = validate_search_queries(raw.get("queries"))
        if len(queries) >= 4:
            return queries
    except Exception as error:
        print(f"Query generation failed, using fallback queries: {error}")

    return validate_search_queries(_fallback_search_queries(idea))


def _normalize_research(raw: dict) -> dict:
    market_overview = str(raw.get("marketOverview", "")).strip()
    if not market_overview:
        raise ValueError("marketOverview is empty")

    def as_string_list(key: str) -> list[str]:
        values = raw.get(key) or []
        if not isinstance(values, list):
            raise ValueError(f"{key} must be a list")
        cleaned = [str(item).strip() for item in values if str(item).strip()]
        if not cleaned:
            raise ValueError(f"{key} is empty")
        return cleaned

    return {
        "marketOverview": market_overview,
        "industryTrends": as_string_list("industryTrends"),
        "competitorInsights": as_string_list("competitorInsights"),
        "businessOpportunities": as_string_list("businessOpportunities"),
        "potentialRisks": as_string_list("potentialRisks"),
    }


def _empty_research_fallback(idea: str) -> dict:
    return {
        "marketOverview": (
            f"Assumption-based overview for '{idea.strip()[:120]}': the market appears "
            "early-stage with demand for practical solutions. Live search was "
            "unavailable, so treat this as directional guidance only."
        ),
        "industryTrends": [
            "Assumption: Digitization and AI-assisted workflows continue to expand.",
            "Assumption: Users prefer simpler onboarding and faster time-to-value.",
            "Assumption: Niche vertical solutions are outperforming generic tools.",
        ],
        "competitorInsights": [
            "Assumption: Incumbents offer broad feature sets but weaker specialization.",
            "Assumption: Newer startups compete on UX speed and focused workflows.",
            "Assumption: Open-source or freemium tools increase pricing pressure.",
        ],
        "businessOpportunities": [
            "Assumption: Focus on one sharp use case for early traction.",
            "Assumption: Partner with niche communities to accelerate distribution.",
            "Assumption: Offer a lightweight MVP before expanding feature scope.",
        ],
        "potentialRisks": [
            "Assumption: Search data was limited; market sizing may be inaccurate.",
            "Assumption: Competitive response could compress differentiation.",
            "Assumption: Adoption risk if onboarding is complex or unclear.",
        ],
    }


def _compact_search_results(results: list[dict]) -> list[dict]:
    """Keep only the most useful snippets to avoid huge Groq prompts."""
    compacted: list[dict] = []
    for item in results[:MAX_MERGED_RESULTS]:
        content = (item.get("content") or "").strip()
        if len(content) > MAX_SNIPPET_CHARS:
            content = content[:MAX_SNIPPET_CHARS].rstrip() + "..."
        compacted.append(
            {
                "title": (item.get("title") or "").strip()[:160],
                "url": (item.get("url") or "").strip(),
                "content": content,
            }
        )
    return compacted


def gather_search_results(idea: str, report: dict | None = None) -> list[dict]:
    """Generate queries, search Tavily sequentially, merge + dedupe URLs."""
    _ = report  # reserved for future query hints; never sent to Tavily
    queries = generate_search_queries(idea)

    print("Generated Search Queries")
    for index, query in enumerate(queries, start=1):
        print(f"{index}. {query}")

    results: list[dict] = []
    seen_urls: set[str] = set()
    total_raw_hits = 0
    successful_searches = 0
    failed_searches = 0

    for index, query in enumerate(queries, start=1):
        print(f"Searching Query {index}...")
        print(query)

        try:
            batch = search_web(query, max_results=MAX_RESULTS_PER_QUERY)
        except Exception as error:
            failed_searches += 1
            print(f"Search Failed: {error}")
            continue

        if not batch:
            failed_searches += 1
            print("Search Failed: no results")
            continue

        successful_searches += 1
        print("Search Success")
        total_raw_hits += len(batch)

        for item in batch:
            url = (item.get("url") or "").strip()
            if url and url in seen_urls:
                continue
            if url:
                seen_urls.add(url)
            results.append(item)

    duplicates_removed = max(total_raw_hits - len(seen_urls), 0)
    compacted = _compact_search_results(results)
    context_size = len(json.dumps(compacted, ensure_ascii=True))
    if context_size > MAX_SEARCH_CONTEXT_CHARS:
        while compacted and len(json.dumps(compacted, ensure_ascii=True)) > MAX_SEARCH_CONTEXT_CHARS:
            compacted.pop()
        context_size = len(json.dumps(compacted, ensure_ascii=True))

    print("Merged Search Results")
    print(f"Unique URLs : {len(seen_urls)}")
    print(f"Duplicate URLs Removed : {duplicates_removed}")
    print(f"Final Context Size : {context_size} chars")

    print("==========================")
    print("Research Agent Debug")
    print("==========================")
    print(f"Generated Queries : {len(queries)}")
    print(f"Successful Searches : {successful_searches}")
    print(f"Failed Searches : {failed_searches}")
    print(f"Unique URLs : {len(seen_urls)}")
    print(f"Duplicate URLs Removed : {duplicates_removed}")
    print(f"Final Context Tokens : {context_size}")
    print("==========================")

    return compacted


def run_research(idea: str, report: dict, search_results: list[dict]) -> dict:
    client = get_client()
    system_prompt = _load_research_prompt()

    # Keep planner context bounded for Groq
    planner_context = {
        "executiveSummary": (report.get("executiveSummary") or "")[:600],
        "problemStatement": (report.get("problemStatement") or "")[:600],
        "coreFeatures": (report.get("coreFeatures") or [])[:6],
        "mvpScope": (report.get("mvpScope") or [])[:6],
    }

    user_content = (
        "Enrich this product idea with market research JSON only.\n\n"
        f"Idea:\n{idea.strip()}\n\n"
        "Planner Product Plan JSON:\n"
        f"{json.dumps(planner_context, ensure_ascii=True)}\n\n"
        "Live Search Results JSON:\n"
        f"{json.dumps(search_results, ensure_ascii=True)}\n\n"
        "If search results are empty or weak, clearly state assumptions."
    )

    try:
        completion = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_content},
            ],
            temperature=GROQ_TEMPERATURE,
            max_tokens=RESEARCH_MAX_TOKENS,
            response_format={"type": "json_object"},
        )
        content = completion.choices[0].message.content or ""
        raw = _extract_json(content)
        return _normalize_research(raw)
    except Exception as error:
        print(f"Research LLM failed, using fallback: {error}")
        return _empty_research_fallback(idea)


def merge_research_into_report(report: dict, research: dict) -> dict:
    """Merge research fields without overwriting planner sections."""
    merged = dict(report or {})
    for key in RESEARCH_KEYS:
        merged[key] = research.get(key)
    return merged


def research_node(state: ProductState) -> dict:
    print("Research Executed")

    idea = state.get("idea", "")
    report = dict(state.get("generated_report") or {})

    search_results = gather_search_results(idea, report)
    research = run_research(idea, report, search_results)
    merged_report = merge_research_into_report(report, research)

    print("Research Complete")

    return {
        "search_results": search_results,
        "research_output": research,
        "generated_report": merged_report,
    }
