"""LangGraph product-plan workflow with parallel fan-out after Planner,
plus a real Human-in-the-Loop checkpoint after the Reviewer (Step 8).

Agents are invoked via thin wrappers so:
- each branch only writes its dedicated output keys (no generated_report races)
- a failed branch does not abort the rest of the graph
- Report Composer is the sole merger into generated_report

Step 8 adds:
- A `human_review` node that pauses the graph (via LangGraph's `interrupt()`)
  after every Reviewer pass, using an in-memory checkpointer so the SAME
  thread_id can be resumed later with a human decision.
- On REQUEST_CHANGES, a `prepare_regeneration` node computes which of the
  four specialized agents need to re-run (keyword-based, see
  app/agents/selective_regeneration.py) and loops back through the SAME
  parallel fan-out / report_composer / reviewer / human_review nodes.
- Branches that are not selected for regeneration return `{}` immediately
  (no Groq/Tavily call) so their previous output is left untouched, while
  targeted branches still run concurrently with each other — the existing
  parallel fan-out structure is unchanged either way.
"""

from __future__ import annotations

from typing import Literal

from langgraph.checkpoint.memory import InMemorySaver as MemorySaver
from langgraph.graph import END, START, StateGraph

from app.agents.feature_prioritizer import feature_prioritizer_node
from app.agents.human_review import human_review_node
from app.agents.persona import persona_node
from app.agents.planner import planner_node
from app.agents.report_composer import report_composer_node
from app.agents.research import research_node
from app.agents.reviewer import reviewer_node
from app.agents.roadmap import roadmap_node
from app.agents.selective_regeneration import determine_regeneration_targets
from app.state.product_state import ProductState

# Maximum number of human-requested revision cycles before the workflow
# stops safely instead of regenerating again. Separate from `retry_count`,
# which is the pre-existing one-shot automatic planner-improvement retry.
MAX_HUMAN_REVISIONS = 3


def route_after_review(state: ProductState) -> Literal["planner", "human_review"]:
    """Route after review.

    The original automatic single-retry improvement loop (score < 8 and no
    retry used yet) is preserved exactly as before, but only applies to the
    very first generation pass (revision_count == 0). Once a human revision
    cycle has started, a low score no longer triggers a full unrelated
    planner rewrite - the human is already in the loop and gets to decide
    via the human_review node below.
    """
    score = int(state.get("review_score") or 0)
    retry_count = int(state.get("retry_count") or 0)
    revision_count = int(state.get("revision_count") or 0)

    print(f"Score = {score}")
    print("Router Decision")

    if revision_count == 0 and score < 8 and retry_count < 1:
        print("Retry")
        return "planner"

    print("Human Review")
    return "human_review"


def route_after_human_review(state: ProductState) -> Literal["prepare_regeneration", "__end__"]:
    """Route after the human decision: regenerate selectively, or end."""
    decision = str(state.get("human_decision") or "").strip().upper()
    revision_count = int(state.get("revision_count") or 0)

    if decision == "REQUEST_CHANGES" and revision_count < MAX_HUMAN_REVISIONS:
        return "prepare_regeneration"

    if decision == "REQUEST_CHANGES":
        print(f"Maximum human revisions reached ({MAX_HUMAN_REVISIONS}). Stopping safely.")

    return END


def planner_branch(state: ProductState) -> dict:
    """Run planner; expose planner_output and seed generated_report for branch reads."""
    result = planner_node(state)
    report = result.get("generated_report") or {}
    update = {
        "planner_output": report,
        # Downstream parallel agents still read planner content from generated_report.
        "generated_report": report,
    }
    if "retry_count" in result:
        update["retry_count"] = result["retry_count"]
    return update


def parallel_start_node(state: ProductState) -> dict:
    print("Parallel Branches Started")
    return {}


def prepare_regeneration_node(state: ProductState) -> dict:
    """Determine which specialized agents to re-run from human feedback."""
    feedback = state.get("human_feedback") or ""
    targets = determine_regeneration_targets(feedback)
    next_revision = int(state.get("revision_count") or 0) + 1

    print("Human Feedback Received")
    print("Selective Regeneration Started")
    print(f"Regenerating: {', '.join(targets)}")

    return {
        "regeneration_targets": targets,
        "revision_count": next_revision,
    }


def _is_regeneration_target(state: ProductState, key: str) -> bool:
    """True if this branch should actually run.

    `regeneration_targets` is None on the initial generation pass (run
    everything); once prepare_regeneration_node sets it, only the listed
    keys should do real work - everyone else is a no-op passthrough.
    """
    targets = state.get("regeneration_targets")
    if targets is None:
        return True
    return key in targets


def research_branch(state: ProductState) -> dict:
    if not _is_regeneration_target(state, "research"):
        print("Research Skipped (not selected for regeneration)")
        return {}
    try:
        result = research_node(state)
        return {
            "research_output": result.get("research_output") or {},
            "search_results": result.get("search_results") or [],
        }
    except Exception as error:
        print(f"Research branch failed, continuing: {error}")
        return {"research_output": {}, "search_results": []}


def persona_branch(state: ProductState) -> dict:
    if not _is_regeneration_target(state, "persona"):
        print("Persona Skipped (not selected for regeneration)")
        return {}
    try:
        result = persona_node(state)
        return {"persona_output": result.get("persona_output") or {}}
    except Exception as error:
        print(f"Persona branch failed, continuing: {error}")
        return {"persona_output": {}}


def feature_branch(state: ProductState) -> dict:
    if not _is_regeneration_target(state, "feature"):
        print("Feature Prioritizer Skipped (not selected for regeneration)")
        return {}
    try:
        result = feature_prioritizer_node(state)
        return {"feature_output": result.get("feature_output") or {}}
    except Exception as error:
        print(f"Feature branch failed, continuing: {error}")
        return {"feature_output": {}}


def roadmap_branch(state: ProductState) -> dict:
    if not _is_regeneration_target(state, "roadmap"):
        print("Roadmap Skipped (not selected for regeneration)")
        return {}
    try:
        result = roadmap_node(state)
        return {"roadmap_output": result.get("roadmap_output") or {}}
    except Exception as error:
        print(f"Roadmap branch failed, continuing: {error}")
        return {"roadmap_output": {}}


def compose_branch(state: ProductState) -> dict:
    print("Parallel Branches Completed")
    return report_composer_node(state)


def build_product_plan_graph():
    graph = StateGraph(ProductState)

    graph.add_node("planner", planner_branch)
    graph.add_node("parallel_start", parallel_start_node)
    graph.add_node("research", research_branch)
    graph.add_node("persona", persona_branch)
    graph.add_node("feature_prioritizer", feature_branch)
    graph.add_node("roadmap", roadmap_branch)
    graph.add_node("report_composer", compose_branch)
    graph.add_node("reviewer", reviewer_node)
    graph.add_node("human_review", human_review_node)
    graph.add_node("prepare_regeneration", prepare_regeneration_node)

    graph.add_edge(START, "planner")
    graph.add_edge("planner", "parallel_start")

    # Human-requested regeneration re-enters the SAME fan-out entry point.
    graph.add_edge("prepare_regeneration", "parallel_start")

    # Fan-out: four independent branches after planner (or after a human
    # revision request - regeneration_targets decides which ones do real work)
    graph.add_edge("parallel_start", "research")
    graph.add_edge("parallel_start", "persona")
    graph.add_edge("parallel_start", "feature_prioritizer")
    graph.add_edge("parallel_start", "roadmap")

    # Fan-in: wait for all branches, then compose
    graph.add_edge("research", "report_composer")
    graph.add_edge("persona", "report_composer")
    graph.add_edge("feature_prioritizer", "report_composer")
    graph.add_edge("roadmap", "report_composer")

    graph.add_edge("report_composer", "reviewer")
    graph.add_conditional_edges(
        "reviewer",
        route_after_review,
        {
            "planner": "planner",
            "human_review": "human_review",
        },
    )

    graph.add_conditional_edges(
        "human_review",
        route_after_human_review,
        {
            "prepare_regeneration": "prepare_regeneration",
            END: END,
        },
    )

    return graph.compile(checkpointer=MemorySaver())


compiled_graph = build_product_plan_graph()
