import os
from pathlib import Path

from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=ENV_PATH, override=True)

GROQ_MODEL = "llama-3.3-70b-versatile"
GROQ_TEMPERATURE = 0.3
GROQ_MAX_TOKENS = 1024


def get_groq_api_key() -> str:
    load_dotenv(dotenv_path=ENV_PATH, override=True)
    key = os.getenv("GROQ_API_KEY", "").strip()
    if not key:
        raise ValueError("GROQ_API_KEY is not set")
    return key


def get_tavily_api_key() -> str:
    """Optional. Empty key triggers graceful LLM-only research fallback."""
    load_dotenv(dotenv_path=ENV_PATH, override=True)
    return os.getenv("TAVILY_API_KEY", "").strip()
