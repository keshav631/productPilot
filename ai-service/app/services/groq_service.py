from groq import Groq

from app.config import (
    GROQ_MAX_TOKENS,
    GROQ_MODEL,
    GROQ_TEMPERATURE,
    get_groq_api_key,
)

_client = None
_client_api_key = None


def get_client() -> Groq:
    """Return a Groq client, recreating it if the API key in .env changed."""
    global _client, _client_api_key
    api_key = get_groq_api_key()
    if _client is None or _client_api_key != api_key:
        _client = Groq(api_key=api_key)
        _client_api_key = api_key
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
