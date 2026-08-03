from pydantic import BaseModel, Field


class ProductPlanRequest(BaseModel):
    idea: str = Field(..., min_length=1)


class RoadmapPhase(BaseModel):
    phase: str
    tasks: list[str] = []


class ProductPlanResponse(BaseModel):
    executiveSummary: str
    problemStatement: str
    targetAudience: list[str]
    coreFeatures: list[str]
    functionalRequirements: list[str]
    nonFunctionalRequirements: list[str]
    mvpScope: list[str]
    roadmap: list[RoadmapPhase]
    marketOverview: str = ""
    industryTrends: list[str] = []
    competitorInsights: list[str] = []
    businessOpportunities: list[str] = []
    potentialRisks: list[str] = []


class ReviewResult(BaseModel):
    status: str
    score: int = Field(..., ge=1, le=10)
    feedback: str


class ProductPlanGenerateResponse(BaseModel):
    report: ProductPlanResponse
    review: ReviewResult
