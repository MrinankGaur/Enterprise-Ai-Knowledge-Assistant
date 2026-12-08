
from app.rag.vector_store import get_vector_store


def get_retriever(k: int = 5):
    vector_store = get_vector_store()

    return vector_store.as_retriever(
        search_kwargs={"k": k}
    )


def retrieve_documents(query: str, k: int = 5):
    retriever = get_retriever(k)

    return retriever.invoke(query)
