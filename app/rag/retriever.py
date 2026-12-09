
from app.rag.vector_store import get_vector_store


def get_retriever(k: int = 5, document_id: str | None = None):
    vector_store = get_vector_store()

    search_kwargs = {"k": k}

    if document_id is not None:
        search_kwargs["filter"] = {
            "document_id": {
                "$eq": document_id
            }
        }

    return vector_store.as_retriever(
        search_kwargs=search_kwargs
    )


def retrieve_documents(
    query: str,
    k: int = 5,
    document_id: str | None = None
):
    retriever = get_retriever(k, document_id)

    return retriever.invoke(query)
