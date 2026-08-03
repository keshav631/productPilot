from groq import Groq

from app.config import (
    GROQ_MAX_TOKENS,
    GROQ_MODEL,
    GROQ_TEMPERATURE,
    get_groq_api_key,
)

_client = None


def get_client() -> Groq:
    global _client
    if _client is None:
        _client = Groq(api_key=get_groq_api_key())
    return _client


def generate_response(prompt: str) -> str:
    client = get_client()
    completion = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[{"role": "user", "content": prompt}],
        temperature=GROQ_TEMPERATURE,
        max_tokens=GROQ_MAX_TOKENS,
    )
    content = completion.choices[0].message.content
    return content or ""
