from typing import Literal

from pydantic import BaseModel, Field


class ProductPlanRequest(BaseModel):
    idea: str = Field(..., min_length=1)


class RoadmapPhase(BaseModel):
    phase: str
    tasks: list[str] = []


class PersonaProfile(BaseModel):
    name: str = ""
    age: str = ""
    occupation: str = ""
    goals: list[str] = []
    painPoints: list[str] = []
    motivations: list[str] = []
    preferredDevices: list[str] = []
    techComfort: str = ""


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
    primaryPersona: PersonaProfile | dict = Field(default_factory=dict)
    secondaryPersona: PersonaProfile | dict = Field(default_factory=dict)
    userStories: list[str] = []
    userJourney: list[str] = []
    mustHave: list[str] = []
    shouldHave: list[str] = []
    couldHave: list[str] = []
    wontHave: list[str] = []
    sprint1: list[str] = []
    sprint2: list[str] = []
    sprint3: list[str] = []
    estimatedTimeline: str = ""


class ReviewResult(BaseModel):
    status: str
    score: int = Field(..., ge=1, le=10)
    feedback: str


class ProductPlanGenerateResponse(BaseModel):
    report: ProductPlanResponse
    review: ReviewResult
    thread_id: str
    status: Literal[
        "WAITING_FOR_REVIEW",
        "APPROVED",
        "CHANGES_REQUESTED",
    ]
    revision_count: int = 0
    revision_limit_reached: bool = False


class ProductPlanResumeRequest(BaseModel):
    thread_id: str = Field(..., min_length=1)
    decision: Literal["APPROVE", "REQUEST_CHANGES"]
    feedback: str | None = None
