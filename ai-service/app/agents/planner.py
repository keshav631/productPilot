import json
import re

from app.config import GROQ_MODEL, GROQ_TEMPERATURE
from app.schemas.product_plan import ProductPlanResponse
from app.services.groq_service import get_client
from app.state.product_state import ProductState

PRODUCT_PLAN_MAX_TOKENS = 4096

SYSTEM_PROMPT = """You are a Senior Product Manager with 10+ years of experience at companies like Google, Microsoft, Atlassian, and Stripe.

You write practical, startup-oriented product plans for early-stage founders.
Think about real users, real business problems, and realistic MVPs.
Avoid generic textbook answers, buzzword filler, and impossible scope.

Return ONLY valid JSON. Never return markdown. Never return explanations. Never wrap JSON in code fences. Do not invent fake metrics, fake customers, or unverifiable claims.

The JSON MUST use exactly these keys and types:
{
  "executiveSummary": "",
  "problemStatement": "",
  "targetAudience": [""],
  "coreFeatures": [""],
  "functionalRequirements": [""],
  "nonFunctionalRequirements": [""],
  "mvpScope": [""],
  "roadmap": [
    {
      "phase": "",
      "tasks": []
    }
  ]
}

SECTION GUIDANCE

1) executiveSummary (string, 3-5 sentences)
Explain product vision, clear business value, and expected impact for users and the business.
Be specific to the given idea.

2) problemStatement (string, 4-6 sentences)
Cover:
- the current problem users face
- why existing solutions fail or fall short
- why this product matters now
Make it concrete and tied to the idea.

3) targetAudience (array of 2-4 strings)
Each item MUST follow this format exactly:
"Name: <segment>. Description: <who they are>. Pain Points: <pain 1>; <pain 2>. Goals: <goal 1>; <goal 2>."
Example:
"Name: Students. Description: College students preparing for exams with limited study time. Pain Points: Poor time management; Information overload from long PDFs. Goals: Faster revision; Track what they have mastered."

4) coreFeatures (array of 5-8 strings)
Each item MUST follow this format exactly:
"Feature: <name>. Description: <what it does and why it matters>. Priority: <High|Medium|Low>."
Prioritize features that unlock the core value of the idea.
Example:
"Feature: PDF Upload. Description: Let students upload study PDFs for processing. Priority: High."

5) functionalRequirements (array of 6-10 strings)
Write realistic software requirements as user/system capability statements.
Example style:
"Users should be able to create an account and sign in securely."
"Users should receive notifications when a quiz is ready."
Keep them testable and implementation-relevant.

6) nonFunctionalRequirements (array of exactly 5 strings)
Use exactly these labels and fill practical targets for this product:
"Performance: <requirement>"
"Security: <requirement>"
"Scalability: <requirement>"
"Availability: <requirement>"
"Usability: <requirement>"

7) mvpScope (array of 4-7 strings)
Only Version 1 features required to validate the idea.
Avoid feature creep, nice-to-haves, and advanced enterprise capabilities.
Each item should be a concrete V1 deliverable.

8) roadmap (array of exactly 4 objects)
Use exactly these phase names:
- "Phase 1: Foundation"
- "Phase 2: Core Product"
- "Phase 3: Growth"
- "Phase 4: Optimization"
Each phase.tasks array should include 3-5 concrete tasks.
Phase 1 should cover essentials like authentication, profile, and basic dashboard where relevant.
Phase 2 should deliver the core product loop.
Phase 3 can include monetization, notifications, or expansion features if relevant.
Phase 4 should focus on quality, performance, and iteration.

QUALITY RULES
- Tailor every section to the provided idea.
- Keep language concise and founder-friendly.
- Prefer practical MVP thinking over complex systems design.
- Do not omit any required key.
- All arrays must contain non-empty strings.
- roadmap must contain exactly 4 phases.
"""


def _extract_json(text: str) -> dict:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    return json.loads(cleaned)


def _build_user_message(
    idea: str,
    existing_report: dict | None = None,
    feedback: str | None = None,
) -> str:
    if existing_report and feedback:
        return (
            "Improve the existing product plan based on the reviewer feedback.\n"
            "Improve ONLY the weak parts mentioned in the review.\n"
            "Do NOT regenerate everything unnecessarily.\n"
            "Keep the same JSON schema and keys.\n"
            "Return JSON only.\n\n"
            f"Idea:\n{idea.strip()}\n\n"
            f"Reviewer Feedback:\n{feedback.strip()}\n\n"
            "Existing Product Plan JSON:\n"
            f"{json.dumps(existing_report, ensure_ascii=True)}"
        )

    return (
        "Create a realistic, startup-oriented product plan for this idea. "
        "Return JSON only using the required schema.\n\n"
        f"Idea:\n{idea.strip()}"
    )


def run_planner(
    idea: str,
    existing_report: dict | None = None,
    feedback: str | None = None,
) -> dict:
    client = get_client()
    completion = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": _build_user_message(idea, existing_report, feedback),
            },
        ],
        temperature=GROQ_TEMPERATURE,
        max_tokens=PRODUCT_PLAN_MAX_TOKENS,
        response_format={"type": "json_object"},
    )

    content = completion.choices[0].message.content or ""
    raw = _extract_json(content)
    plan = ProductPlanResponse.model_validate(raw)
    return plan.model_dump()


def planner_node(state: ProductState) -> dict:
    print("Planner Executed")

    idea = state.get("idea", "")
    existing_report = state.get("generated_report")
    feedback = state.get("review_feedback")
    retry_count = int(state.get("retry_count") or 0)

    # Improvement mode: prior report + reviewer feedback present
    if existing_report and feedback:
        next_retry = retry_count + 1
        print(f"Retry Count = {next_retry}")
        report = run_planner(
            idea,
            existing_report=existing_report,
            feedback=feedback,
        )
        return {
            "generated_report": report,
            "retry_count": next_retry,
        }

    print(f"Retry Count = {retry_count}")
    report = run_planner(idea)
    return {
        "generated_report": report,
        "retry_count": retry_count,
    }
