
from functools import lru_cache

from langchain_chroma import Chroma
from chromadb import PersistentClient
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

@lru_cache(maxsize=1)
def get_chroma_client():
    return PersistentClient(
        path=settings.CHROMA_PERSIST_DIRECTORY
    )


def get_document_collection():
    client = get_chroma_client()

    return client.get_or_create_collection(
        name="enterprise_documents"
    )
