"""Simple keyword-based selective regeneration for HITL feedback.

Not an LLM agent. Given the human's free-text feedback, decides which of the
four specialized agents (research, persona, feature, roadmap) need to re-run.

Deliberately small and readable per Step 8 scope:
- Match feedback text against a short keyword list per agent.
- Cascade to downstream agents that already consume the matched agent's
  output as context (feature reads research/persona; roadmap reads
  persona/feature — see feature_prioritizer.py / roadmap.py), so the
  regenerated sections stay consistent with each other.
- If feedback is empty or matches nothing, regenerate everything.
"""

ALL_TARGETS = ("research", "persona", "feature", "roadmap")

KEYWORD_TARGET_MAP = {
    "research": [
        "market", "competitor", "competition", "trend", "industry",
        "opportunit", "risk", "research",
    ],
    "persona": [
        "persona", "audience", "target", "user", "customer", "demographic",
        "buyer", "segment", "developer", "engineer",
    ],
    "feature": [
        "feature", "priorit", "mvp", "moscow", "must have", "should have",
        "could have", "won't have", "scope",
    ],
    "roadmap": [
        "roadmap", "sprint", "timeline", "schedule", "phase", "milestone",
        "delivery",
    ],
}

# Agents whose output is already consumed as context by other agents, so a
# change to one should regenerate the ones that depend on it too.
DEPENDENTS = {
    "research": ["feature", "roadmap"],
    "persona": ["feature", "roadmap"],
    "feature": ["roadmap"],
    "roadmap": [],
}


def determine_regeneration_targets(feedback: str | None) -> list[str]:
    """Return the ordered list of agent keys to regenerate for this feedback."""
    text = (feedback or "").lower().strip()
    if not text:
        return list(ALL_TARGETS)

    matched = {
        target
        for target, keywords in KEYWORD_TARGET_MAP.items()
        if any(keyword in text for keyword in keywords)
    }

    if not matched:
        # Broad/unclear feedback: regenerate all specialized sections.
        return list(ALL_TARGETS)

    expanded = set(matched)
    for target in matched:
        expanded.update(DEPENDENTS.get(target, []))

    return [target for target in ALL_TARGETS if target in expanded]
