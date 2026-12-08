
from functools import lru_cache

from langchain_chroma import Chroma

from app.core.config import settings
from app.services.embeddings import get_embedding_model


@lru_cache(maxsize=1)
def get_vector_store() -> Chroma:

    print("Initializing ChromaDB vector store...")

    embeddings = get_embedding_model()

    vector_store = Chroma(
        collection_name="enterprise_documents",
        embedding_function=embeddings,
        persist_directory=settings.CHROMA_PERSIST_DIRECTORY
    )

    return vector_store
