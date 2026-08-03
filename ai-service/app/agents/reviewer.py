import json
import re
from pathlib import Path

from app.config import GROQ_MODEL, GROQ_TEMPERATURE
from app.services.groq_service import get_client
from app.state.product_state import ProductState

REVIEW_MAX_TOKENS = 512
PROMPT_PATH = Path(__file__).resolve().parent.parent / "prompts" / "reviewer_prompt.txt"

VALID_STATUSES = {"approved", "needs_improvement"}


def _load_reviewer_prompt() -> str:
    return PROMPT_PATH.read_text(encoding="utf-8").strip()


def _extract_json(text: str) -> dict:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    return json.loads(cleaned)


def _normalize_review(raw: dict) -> dict:
    status = str(raw.get("status", "")).strip().lower()
    if status not in VALID_STATUSES:
        raise ValueError(f"Invalid review status: {status}")

    score = int(raw.get("score"))
    if score < 1 or score > 10:
        raise ValueError(f"Invalid review score: {score}")

    feedback = str(raw.get("feedback", "")).strip()
    if not feedback:
        raise ValueError("Review feedback is empty")

    words = feedback.split()
    if len(words) > 100:
        feedback = " ".join(words[:100])

    return {
        "status": status,
        "score": score,
        "feedback": feedback,
    }


def run_reviewer(generated_report: dict) -> dict:
    client = get_client()
    system_prompt = _load_reviewer_prompt()
    report_json = json.dumps(generated_report, ensure_ascii=True)

    completion = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": (
                    "Review the following product plan JSON. "
                    "Return review JSON only. Do not modify the plan.\n\n"
                    f"{report_json}"
                ),
            },
        ],
        temperature=GROQ_TEMPERATURE,
        max_tokens=REVIEW_MAX_TOKENS,
        response_format={"type": "json_object"},
    )

    content = completion.choices[0].message.content or ""
    raw = _extract_json(content)
    return _normalize_review(raw)


def reviewer_node(state: ProductState) -> dict:
    print("Reviewer Node Executed")
    report = state.get("generated_report") or {}
    review = run_reviewer(report)
    return {
        "review_status": review["status"],
        "review_score": review["score"],
        "review_feedback": review["feedback"],
    }
