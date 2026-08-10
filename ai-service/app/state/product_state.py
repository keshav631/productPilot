from typing import NotRequired, TypedDict


class ProductState(TypedDict):
    idea: str
    planner_output: NotRequired[dict]
    research_output: NotRequired[dict]
    persona_output: NotRequired[dict]
    feature_output: NotRequired[dict]
    roadmap_output: NotRequired[dict]
    generated_report: NotRequired[dict]
    review_status: NotRequired[str]
    review_score: NotRequired[int]
    review_feedback: NotRequired[str]
    retry_count: NotRequired[int]
    search_results: NotRequired[list]

    # --- Step 8: Human-in-the-Loop fields ---
    thread_id: NotRequired[str]
    human_feedback: NotRequired[str]
    human_decision: NotRequired[str]  # "APPROVE" | "REQUEST_CHANGES"
    revision_count: NotRequired[int]
    regeneration_targets: NotRequired[list[str] | None]
