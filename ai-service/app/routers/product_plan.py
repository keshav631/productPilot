from fastapi import APIRouter
from fastapi.responses import JSONResponse

from app.graph.builder import compiled_graph
from app.schemas.product_plan import (
    ProductPlanGenerateResponse,
    ProductPlanRequest,
)

router = APIRouter()


@router.post("/generate-product-plan", response_model=ProductPlanGenerateResponse)
def create_product_plan(payload: ProductPlanRequest):
    try:
        result = compiled_graph.invoke({"idea": payload.idea, "retry_count": 0})
        plan = result.get("generated_report")
        if not plan:
            raise ValueError("Graph did not return generated_report")

        review_status = result.get("review_status")
        review_score = result.get("review_score")
        review_feedback = result.get("review_feedback")
        if not review_status or review_score is None or not review_feedback:
            raise ValueError("Graph did not return review fields")

        return {
            "report": plan,
            "review": {
                "status": review_status,
                "score": review_score,
                "feedback": review_feedback,
            },
        }
    except Exception as error:
        print(f"Product plan generation error: {error}")
        return JSONResponse(
            status_code=503,
            content={
                "success": False,
                "message": "AI service unavailable",
            },
        )
