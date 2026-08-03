"""LangGraph product-plan workflow with parallel fan-out after Planner.

Agents are invoked via thin wrappers so:
- each branch only writes its dedicated output keys (no generated_report races)
- a failed branch does not abort the rest of the graph
- Report Composer is the sole merger into generated_report
"""

from __future__ import annotations

from typing import Literal

from langgraph.graph import END, START, StateGraph

from app.agents.feature_prioritizer import feature_prioritizer_node
from app.agents.persona import persona_node
from app.agents.planner import planner_node
from app.agents.report_composer import report_composer_node
from app.agents.research import research_node
from app.agents.reviewer import reviewer_node
from app.agents.roadmap import roadmap_node
from app.state.product_state import ProductState


def route_after_review(state: ProductState) -> Literal["planner", "__end__"]:
    """Route after review: approve/end, or allow one planner improvement retry."""
    score = int(state.get("review_score") or 0)
    retry_count = int(state.get("retry_count") or 0)

    print(f"Score = {score}")
    print("Router Decision")

    if score >= 8:
        print("END")
        return END

    if retry_count < 1:
        print("Retry")
        return "planner"

    print("END")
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


def research_branch(state: ProductState) -> dict:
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
    try:
        result = persona_node(state)
        return {"persona_output": result.get("persona_output") or {}}
    except Exception as error:
        print(f"Persona branch failed, continuing: {error}")
        return {"persona_output": {}}


def feature_branch(state: ProductState) -> dict:
    try:
        result = feature_prioritizer_node(state)
        return {"feature_output": result.get("feature_output") or {}}
    except Exception as error:
        print(f"Feature branch failed, continuing: {error}")
        return {"feature_output": {}}


def roadmap_branch(state: ProductState) -> dict:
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

    graph.add_edge(START, "planner")
    graph.add_edge("planner", "parallel_start")

    # Fan-out: four independent branches after planner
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
            END: END,
        },
    )
    return graph.compile()


compiled_graph = build_product_plan_graph()
