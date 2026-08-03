from langgraph.graph import END, START, StateGraph

from app.agents.planner import planner_node
from app.agents.reviewer import reviewer_node
from app.state.product_state import ProductState


def build_product_plan_graph():
    graph = StateGraph(ProductState)
    graph.add_node("planner", planner_node)
    graph.add_node("reviewer", reviewer_node)
    graph.add_edge(START, "planner")
    graph.add_edge("planner", "reviewer")
    graph.add_edge("reviewer", END)
    return graph.compile()


compiled_graph = build_product_plan_graph()
