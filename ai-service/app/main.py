from fastapi import FastAPI

from app.routers.chat import router as chat_router
from app.routers.product_plan import router as product_plan_router

app = FastAPI(title="ProductPilot AI Service")

app.include_router(chat_router)
app.include_router(product_plan_router)


@app.get("/")
def root():
    return {"message": "AI Service Running"}


@app.get("/health")
def health():
    return {"status": "OK"}
