import uuid

from fastapi import APIRouter
from fastapi.responses import JSONResponse
from langgraph.types import Command

from app.graph.builder import MAX_HUMAN_REVISIONS, compiled_graph
from app.schemas.product_plan import (
    ProductPlanGenerateResponse,
    ProductPlanRequest,
    ProductPlanResumeRequest,
)

router = APIRouter()


def _log_workflow_outcome(result: dict) -> None:
    if "__interrupt__" in result:
        print("Human Review Required")
        print("Workflow Paused")
    else:
        print("Workflow Completed")


def _result_to_response(result: dict, thread_id: str) -> dict:
    plan = result.get("generated_report")
    if not plan:
        raise ValueError("Graph did not return generated_report")

    review_status = result.get("review_status")
    review_score = result.get("review_score")
    review_feedback = result.get("review_feedback")
    if not review_status or review_score is None or not review_feedback:
        raise ValueError("Graph did not return review fields")

    revision_count = int(result.get("revision_count") or 0)
    paused = "__interrupt__" in result

    if paused:
        status = "WAITING_FOR_REVIEW"
    elif result.get("human_decision") == "APPROVE":
        status = "APPROVED"
    else:
        # Graph ended without an interrupt and without an APPROVE decision:
        # this only happens when REQUEST_CHANGES hit the revision cap.
        status = "CHANGES_REQUESTED"

    return {
        "report": plan,
        "review": {
            "status": review_status,
            "score": review_score,
            "feedback": review_feedback,
        },
        "thread_id": thread_id,
        "status": status,
        "revision_count": revision_count,
        "revision_limit_reached": (not paused) and revision_count >= MAX_HUMAN_REVISIONS,
    }


@router.post("/generate-product-plan", response_model=ProductPlanGenerateResponse)
def create_product_plan(payload: ProductPlanRequest):
    thread_id = str(uuid.uuid4())
    config = {"configurable": {"thread_id": thread_id}}
    try:
        result = compiled_graph.invoke(
            {"idea": payload.idea, "retry_count": 0, "revision_count": 0},
            config,
        )
        _log_workflow_outcome(result)
        return _result_to_response(result, thread_id)
    except Exception as error:
        print(f"Product plan generation error: {error}")
        return JSONResponse(
            status_code=503,
            content={
                "success": False,
                "message": "AI service unavailable",
            },
        )


@router.post("/resume-product-plan", response_model=ProductPlanGenerateResponse)
def resume_product_plan(payload: ProductPlanResumeRequest):
    config = {"configurable": {"thread_id": payload.thread_id}}
    try:
        snapshot = compiled_graph.get_state(config)
        if not snapshot or "human_review" not in (snapshot.next or ()):
            return JSONResponse(
                status_code=409,
                content={
                    "success": False,
                    "message": "No active human review pending for this workflow",
                },
            )

        print(f"Human Decision: {payload.decision}")
        resume_value = {
            "decision": payload.decision,
            "feedback": (payload.feedback or "").strip(),
        }
        result = compiled_graph.invoke(Command(resume=resume_value), config)
        print("Workflow Resumed")
        _log_workflow_outcome(result)
        return _result_to_response(result, payload.thread_id)
    except Exception as error:
        print(f"Resume product plan error: {error}")
        return JSONResponse(
            status_code=503,
            content={
                "success": False,
                "message": "AI service unavailable",
            },
        )
