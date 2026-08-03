from typing import Literal

from langgraph.graph import END, START, StateGraph

from app.agents.planner import planner_node
from app.agents.research import research_node
from app.agents.reviewer import reviewer_node
from app.state.product_state import ProductState


def route_after_review(state: ProductState) -> Literal["planner", "__end__"]:
    """Route after review: approve/end, or allow one planner improvement retry."""
    score = int(state.get("review_score") or 0)
    retry_count = int(state.get("retry_count") or 0)

    print(f"Score = {score}")
    print("Router")

    if score >= 8:
        print("END")
        return END

    if retry_count < 1:
        print("Retry")
        return "planner"

    print("END")
    return END


def build_product_plan_graph():
    graph = StateGraph(ProductState)
    graph.add_node("planner", planner_node)
    graph.add_node("research", research_node)
    graph.add_node("reviewer", reviewer_node)

    graph.add_edge(START, "planner")
    graph.add_edge("planner", "research")
    graph.add_edge("research", "reviewer")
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
