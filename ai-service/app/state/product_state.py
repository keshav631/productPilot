from typing import NotRequired, TypedDict


class ProductState(TypedDict):
    idea: str
    generated_report: NotRequired[dict]
    review_status: NotRequired[str]
    review_score: NotRequired[int]
    review_feedback: NotRequired[str]
