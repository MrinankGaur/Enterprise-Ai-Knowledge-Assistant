from langchain_groq import ChatGroq

from app.core.config import settings


def get_llm() -> ChatGroq:
    if not settings.GROQ_API_KEY:
        raise ValueError("GROQ_API_KEY is not configured")

    llm = ChatGroq(
        model="openai/gpt-oss-120b",
        api_key=settings.GROQ_API_KEY,
    )

    return llm
