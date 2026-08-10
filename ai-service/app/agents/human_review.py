"""Human review checkpoint node.

This is NOT an LLM agent and NOT a Tavily consumer. It represents the point
where the graph pauses and waits for a real human decision. All it does is
call LangGraph's `interrupt()` with the current report/review for display,
and once resumed, record the decision + feedback onto state.

Important: any code placed *before* `interrupt()` in this function re-runs
every time the graph resumes (LangGraph replays the interrupted node from its
start), so this node intentionally does no printing/logging before the
`interrupt()` call — the "Human Review Required" / "Workflow Paused" /
"Human Decision: ..." logs live in the FastAPI router instead, where they
only ever run once per actual HTTP request.
"""

from app.state.product_state import ProductState

try:
    from langgraph.types import interrupt
except ImportError:  # pragma: no cover - safety net for older langgraph pins
    interrupt = None


def human_review_node(state: ProductState) -> dict:
    if interrupt is None:
        raise RuntimeError("langgraph.types.interrupt is not available")

    decision_payload = interrupt(
        {
            "generated_report": state.get("generated_report"),
            "review_status": state.get("review_status"),
            "review_score": state.get("review_score"),
            "review_feedback": state.get("review_feedback"),
            "revision_count": state.get("revision_count", 0),
        }
    )

    decision_payload = decision_payload if isinstance(decision_payload, dict) else {}
    decision = str(decision_payload.get("decision", "")).strip().upper()
    feedback = str(decision_payload.get("feedback", "")).strip()

    return {
        "human_decision": decision,
        "human_feedback": feedback,
    }
