from fastapi import APIRouter
from fastapi.responses import JSONResponse

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.groq_service import generate_response

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
def chat(payload: ChatRequest):
    try:
        response_text = generate_response(payload.message)
        return ChatResponse(response=response_text)
    except Exception as error:
        print(f"Groq chat error: {error}")
        return JSONResponse(
            status_code=503,
            content={"success": False, "message": "AI service unavailable"},
        )
