import json
import re
from pathlib import Path

from app.config import GROQ_MODEL, GROQ_TEMPERATURE
from app.services.groq_service import get_client
from app.state.product_state import ProductState

PERSONA_MAX_TOKENS = 2048
PROMPT_PATH = Path(__file__).resolve().parent.parent / "prompts" / "persona_prompt.txt"

PERSONA_KEYS = (
    "primaryPersona",
    "secondaryPersona",
    "userStories",
    "userJourney",
)

EMPTY_PERSONA = {
    "primaryPersona": {},
    "secondaryPersona": {},
    "userStories": [],
    "userJourney": [],
}


def _load_persona_prompt() -> str:
    return PROMPT_PATH.read_text(encoding="utf-8").strip()


def _extract_json(text: str) -> dict:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    return json.loads(cleaned)


def _as_string_list(value, *, min_items: int = 0) -> list[str]:
    if not isinstance(value, list):
        return []
    cleaned = [str(item).strip() for item in value if str(item).strip()]
    if min_items and len(cleaned) < min_items:
        return cleaned
    return cleaned


def _normalize_persona_block(raw: dict | None) -> dict:
    data = raw if isinstance(raw, dict) else {}
    tech = str(data.get("techComfort", "")).strip()
    if tech and tech.lower() not in {"low", "medium", "high"}:
        tech = "Medium"
    elif tech:
        tech = tech.capitalize()

    return {
        "name": str(data.get("name", "")).strip(),
        "age": str(data.get("age", "")).strip(),
        "occupation": str(data.get("occupation", "")).strip(),
        "goals": _as_string_list(data.get("goals")),
        "painPoints": _as_string_list(data.get("painPoints")),
        "motivations": _as_string_list(data.get("motivations")),
        "preferredDevices": _as_string_list(data.get("preferredDevices")),
        "techComfort": tech,
    }


def _normalize_persona(raw: dict) -> dict:
    primary = _normalize_persona_block(raw.get("primaryPersona"))
    secondary = _normalize_persona_block(raw.get("secondaryPersona"))
    stories = _as_string_list(raw.get("userStories"))
    journey = _as_string_list(raw.get("userJourney"))

    if not primary.get("name") or not secondary.get("name"):
        raise ValueError("Persona names are required")
    if not stories:
        raise ValueError("userStories is empty")
    if not journey:
        raise ValueError("userJourney is empty")

    return {
        "primaryPersona": primary,
        "secondaryPersona": secondary,
        "userStories": stories,
        "userJourney": journey,
    }


def _planner_slice(report: dict) -> dict:
    return {
        "executiveSummary": (report.get("executiveSummary") or "")[:700],
        "problemStatement": (report.get("problemStatement") or "")[:700],
        "targetAudience": (report.get("targetAudience") or [])[:4],
        "coreFeatures": (report.get("coreFeatures") or [])[:6],
        "mvpScope": (report.get("mvpScope") or [])[:6],
    }


def _research_slice(report: dict, research_output: dict | None) -> dict:
    source = research_output or {}
    return {
        "marketOverview": (source.get("marketOverview") or report.get("marketOverview") or "")[
            :700
        ],
        "industryTrends": (source.get("industryTrends") or report.get("industryTrends") or [])[
            :5
        ],
        "competitorInsights": (
            source.get("competitorInsights") or report.get("competitorInsights") or []
        )[:5],
        "businessOpportunities": (
            source.get("businessOpportunities") or report.get("businessOpportunities") or []
        )[:5],
        "potentialRisks": (source.get("potentialRisks") or report.get("potentialRisks") or [])[
            :5
        ],
    }


def run_persona(idea: str, report: dict, research_output: dict | None = None) -> dict:
    client = get_client()
    system_prompt = _load_persona_prompt()
    user_content = (
        "Create realistic user personas and journey JSON only.\n\n"
        f"Idea:\n{idea.strip()}\n\n"
        "Planner Report JSON:\n"
        f"{json.dumps(_planner_slice(report), ensure_ascii=True)}\n\n"
        "Research Report JSON:\n"
        f"{json.dumps(_research_slice(report, research_output), ensure_ascii=True)}"
    )

    completion = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content},
        ],
        temperature=GROQ_TEMPERATURE,
        max_tokens=PERSONA_MAX_TOKENS,
        response_format={"type": "json_object"},
    )
    content = completion.choices[0].message.content or ""
    raw = _extract_json(content)
    return _normalize_persona(raw)


def merge_persona_into_report(report: dict, persona: dict) -> dict:
    """Append persona fields without overwriting planner/research sections."""
    merged = dict(report or {})
    for key in PERSONA_KEYS:
        merged[key] = persona.get(key, EMPTY_PERSONA.get(key))
    return merged


def persona_node(state: ProductState) -> dict:
    print("Persona Executed")

    idea = state.get("idea", "")
    report = dict(state.get("generated_report") or {})
    research_output = state.get("research_output")

    persona = dict(EMPTY_PERSONA)
    for attempt in range(2):
        try:
            persona = run_persona(idea, report, research_output)
            break
        except Exception as error:
            print(f"Persona generation failed (attempt {attempt + 1}): {error}")
            persona = dict(EMPTY_PERSONA)

    merged_report = merge_persona_into_report(report, persona)
    return {
        "persona_output": persona,
        "generated_report": merged_report,
    }
