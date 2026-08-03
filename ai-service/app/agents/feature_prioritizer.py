import json
import re
from pathlib import Path

from app.config import GROQ_MODEL, GROQ_TEMPERATURE
from app.services.groq_service import get_client
from app.state.product_state import ProductState

FEATURE_MAX_TOKENS = 1536
PROMPT_PATH = Path(__file__).resolve().parent.parent / "prompts" / "feature_prompt.txt"

FEATURE_KEYS = ("mustHave", "shouldHave", "couldHave", "wontHave")

EMPTY_FEATURES = {
    "mustHave": [],
    "shouldHave": [],
    "couldHave": [],
    "wontHave": [],
}


def _load_prompt() -> str:
    return PROMPT_PATH.read_text(encoding="utf-8").strip()


def _extract_json(text: str) -> dict:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    return json.loads(cleaned)


def _as_string_list(value) -> list[str]:
    if not isinstance(value, list):
        return []
    return [str(item).strip() for item in value if str(item).strip()]


def _normalize_features(raw: dict) -> dict:
    result = {
        "mustHave": _as_string_list(raw.get("mustHave")),
        "shouldHave": _as_string_list(raw.get("shouldHave")),
        "couldHave": _as_string_list(raw.get("couldHave")),
        "wontHave": _as_string_list(raw.get("wontHave")),
    }
    if not result["mustHave"]:
        raise ValueError("mustHave is empty")
    return result


def _context_slices(report: dict, research_output: dict | None, persona_output: dict | None) -> dict:
    research = research_output or {}
    persona = persona_output or {}
    return {
        "planner": {
            "executiveSummary": (report.get("executiveSummary") or "")[:500],
            "coreFeatures": (report.get("coreFeatures") or [])[:8],
            "mvpScope": (report.get("mvpScope") or [])[:8],
            "functionalRequirements": (report.get("functionalRequirements") or [])[:8],
        },
        "research": {
            "marketOverview": (research.get("marketOverview") or report.get("marketOverview") or "")[
                :400
            ],
            "businessOpportunities": (
                research.get("businessOpportunities") or report.get("businessOpportunities") or []
            )[:4],
            "potentialRisks": (research.get("potentialRisks") or report.get("potentialRisks") or [])[
                :4
            ],
        },
        "persona": {
            "primaryPersona": persona.get("primaryPersona") or report.get("primaryPersona") or {},
            "secondaryPersona": persona.get("secondaryPersona")
            or report.get("secondaryPersona")
            or {},
            "userStories": (persona.get("userStories") or report.get("userStories") or [])[:5],
        },
    }


def run_feature_prioritizer(
    idea: str,
    report: dict,
    research_output: dict | None = None,
    persona_output: dict | None = None,
) -> dict:
    client = get_client()
    context = _context_slices(report, research_output, persona_output)
    completion = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[
            {"role": "system", "content": _load_prompt()},
            {
                "role": "user",
                "content": (
                    "Prioritize features with MoSCoW. Return JSON only.\n\n"
                    f"Idea:\n{idea.strip()}\n\n"
                    f"Context JSON:\n{json.dumps(context, ensure_ascii=True)}"
                ),
            },
        ],
        temperature=GROQ_TEMPERATURE,
        max_tokens=FEATURE_MAX_TOKENS,
        response_format={"type": "json_object"},
    )
    content = completion.choices[0].message.content or ""
    return _normalize_features(_extract_json(content))


def merge_features_into_report(report: dict, features: dict) -> dict:
    merged = dict(report or {})
    for key in FEATURE_KEYS:
        merged[key] = features.get(key, [])
    return merged


def feature_prioritizer_node(state: ProductState) -> dict:
    print("Feature Prioritizer Executed")

    idea = state.get("idea", "")
    report = dict(state.get("generated_report") or {})
    research_output = state.get("research_output")
    persona_output = state.get("persona_output")

    features = dict(EMPTY_FEATURES)
    for attempt in range(2):
        try:
            features = run_feature_prioritizer(
                idea, report, research_output, persona_output
            )
            break
        except Exception as error:
            print(f"Feature prioritizer failed (attempt {attempt + 1}): {error}")
            features = dict(EMPTY_FEATURES)

    return {
        "feature_output": features,
        "generated_report": merge_features_into_report(report, features),
    }
