
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    # Groq
    GROQ_API_KEY: str = ""

    # PostgreSQL
    DATABASE_URL: str = ""

    # ChromaDB
    CHROMA_PERSIST_DIRECTORY: str = "data/chroma"

    # Embeddings
    EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
