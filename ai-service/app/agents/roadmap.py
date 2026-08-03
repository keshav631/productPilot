import json
import re
from pathlib import Path

from app.config import GROQ_MODEL, GROQ_TEMPERATURE
from app.services.groq_service import get_client
from app.state.product_state import ProductState

ROADMAP_MAX_TOKENS = 1536
PROMPT_PATH = Path(__file__).resolve().parent.parent / "prompts" / "roadmap_prompt.txt"

ROADMAP_OUTPUT_KEYS = ("sprint1", "sprint2", "sprint3", "estimatedTimeline")

EMPTY_ROADMAP = {
    "sprint1": [],
    "sprint2": [],
    "sprint3": [],
    "estimatedTimeline": "",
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


def _normalize_roadmap(raw: dict) -> dict:
    result = {
        "sprint1": _as_string_list(raw.get("sprint1")),
        "sprint2": _as_string_list(raw.get("sprint2")),
        "sprint3": _as_string_list(raw.get("sprint3")),
        "estimatedTimeline": str(raw.get("estimatedTimeline", "")).strip(),
    }
    if not result["sprint1"] or not result["sprint2"] or not result["sprint3"]:
        raise ValueError("All sprints must be non-empty")
    if not result["estimatedTimeline"]:
        raise ValueError("estimatedTimeline is empty")
    return result


def _priority_slice(report: dict, feature_output: dict | None) -> dict:
    features = feature_output or {}
    return {
        "mustHave": features.get("mustHave") or report.get("mustHave") or [],
        "shouldHave": features.get("shouldHave") or report.get("shouldHave") or [],
        "couldHave": features.get("couldHave") or report.get("couldHave") or [],
        "wontHave": features.get("wontHave") or report.get("wontHave") or [],
    }


def run_roadmap(
    idea: str,
    report: dict,
    research_output: dict | None = None,
    persona_output: dict | None = None,
    feature_output: dict | None = None,
) -> dict:
    client = get_client()
    research = research_output or {}
    persona = persona_output or {}
    context = {
        "planner": {
            "executiveSummary": (report.get("executiveSummary") or "")[:400],
            "mvpScope": (report.get("mvpScope") or [])[:6],
        },
        "research": {
            "potentialRisks": (research.get("potentialRisks") or report.get("potentialRisks") or [])[
                :3
            ],
        },
        "persona": {
            "primaryPersonaName": (
                (persona.get("primaryPersona") or report.get("primaryPersona") or {}).get("name")
                or ""
            ),
            "userJourney": (persona.get("userJourney") or report.get("userJourney") or [])[:5],
        },
        "prioritizedFeatures": _priority_slice(report, feature_output),
    }

    completion = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[
            {"role": "system", "content": _load_prompt()},
            {
                "role": "user",
                "content": (
                    "Create an implementation roadmap from prioritized features. "
                    "Use mustHave and shouldHave primarily. Return JSON only.\n\n"
                    f"Idea:\n{idea.strip()}\n\n"
                    f"Context JSON:\n{json.dumps(context, ensure_ascii=True)}"
                ),
            },
        ],
        temperature=GROQ_TEMPERATURE,
        max_tokens=ROADMAP_MAX_TOKENS,
        response_format={"type": "json_object"},
    )
    content = completion.choices[0].message.content or ""
    return _normalize_roadmap(_extract_json(content))


def merge_roadmap_into_report(report: dict, roadmap_output: dict) -> dict:
    """Append sprint roadmap fields without overwriting planner `roadmap` phases."""
    merged = dict(report or {})
    for key in ROADMAP_OUTPUT_KEYS:
        merged[key] = roadmap_output.get(key, EMPTY_ROADMAP.get(key))
    return merged


def roadmap_node(state: ProductState) -> dict:
    print("Roadmap Executed")

    idea = state.get("idea", "")
    report = dict(state.get("generated_report") or {})
    research_output = state.get("research_output")
    persona_output = state.get("persona_output")
    feature_output = state.get("feature_output")

    roadmap_output = dict(EMPTY_ROADMAP)
    for attempt in range(2):
        try:
            roadmap_output = run_roadmap(
                idea,
                report,
                research_output,
                persona_output,
                feature_output,
            )
            break
        except Exception as error:
            print(f"Roadmap generation failed (attempt {attempt + 1}): {error}")
            roadmap_output = dict(EMPTY_ROADMAP)

    return {
        "roadmap_output": roadmap_output,
        "generated_report": merge_roadmap_into_report(report, roadmap_output),
    }
