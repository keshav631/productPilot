"""Merge dedicated agent outputs into a single generated_report.

This is NOT an LLM agent — it never calls Groq.
"""

from app.state.product_state import ProductState

PLANNER_KEYS = (
    "executiveSummary",
    "problemStatement",
    "targetAudience",
    "coreFeatures",
    "functionalRequirements",
    "nonFunctionalRequirements",
    "mvpScope",
    "roadmap",
)

RESEARCH_KEYS = (
    "marketOverview",
    "industryTrends",
    "competitorInsights",
    "businessOpportunities",
    "potentialRisks",
)

PERSONA_KEYS = (
    "primaryPersona",
    "secondaryPersona",
    "userStories",
    "userJourney",
)

FEATURE_KEYS = (
    "mustHave",
    "shouldHave",
    "couldHave",
    "wontHave",
)

ROADMAP_KEYS = (
    "sprint1",
    "sprint2",
    "sprint3",
    "estimatedTimeline",
)

EMPTY_REPORT = {
    "executiveSummary": "",
    "problemStatement": "",
    "targetAudience": [],
    "coreFeatures": [],
    "functionalRequirements": [],
    "nonFunctionalRequirements": [],
    "mvpScope": [],
    "roadmap": [],
    "marketOverview": "",
    "industryTrends": [],
    "competitorInsights": [],
    "businessOpportunities": [],
    "potentialRisks": [],
    "primaryPersona": {},
    "secondaryPersona": {},
    "userStories": [],
    "userJourney": [],
    "mustHave": [],
    "shouldHave": [],
    "couldHave": [],
    "wontHave": [],
    "sprint1": [],
    "sprint2": [],
    "sprint3": [],
    "estimatedTimeline": "",
}


def _safe_dict(value) -> dict:
    return value if isinstance(value, dict) else {}


def _merge_keys(target: dict, source: dict, keys: tuple[str, ...]) -> None:
    """Copy keys from source when present; skip missing without crashing."""
    for key in keys:
        if key not in source:
            continue
        value = source.get(key)
        if value is None:
            continue
        target[key] = value


def compose_generated_report(
    planner_output: dict | None = None,
    research_output: dict | None = None,
    persona_output: dict | None = None,
    feature_output: dict | None = None,
    roadmap_output: dict | None = None,
) -> dict:
    """Build one unified report from available section outputs."""
    report = dict(EMPTY_REPORT)

    planner = _safe_dict(planner_output)
    research = _safe_dict(research_output)
    persona = _safe_dict(persona_output)
    features = _safe_dict(feature_output)
    roadmap = _safe_dict(roadmap_output)

    _merge_keys(report, planner, PLANNER_KEYS)
    _merge_keys(report, research, RESEARCH_KEYS)
    _merge_keys(report, persona, PERSONA_KEYS)
    _merge_keys(report, features, FEATURE_KEYS)
    _merge_keys(report, roadmap, ROADMAP_KEYS)

    return report


def report_composer_node(state: ProductState) -> dict:
    print("Report Composer Executed")

    try:
        planner_output = state.get("planner_output")
        if not planner_output:
            # Fallback: planner may have left sections on generated_report
            planner_output = state.get("generated_report")

        report = compose_generated_report(
            planner_output=planner_output,
            research_output=state.get("research_output"),
            persona_output=state.get("persona_output"),
            feature_output=state.get("feature_output"),
            roadmap_output=state.get("roadmap_output"),
        )
    except Exception as error:
        print(f"Report Composer failed, using empty/partial fallback: {error}")
        report = dict(EMPTY_REPORT)
        try:
            planner = _safe_dict(state.get("planner_output") or state.get("generated_report"))
            _merge_keys(report, planner, PLANNER_KEYS)
        except Exception:
            pass

    return {"generated_report": report}
