
from app.rag.vector_store import get_vector_store


def test_retrieval():
    vector_store = get_vector_store()

    query = "What information is available about Mrinank?"

    results = vector_store.similarity_search(
        query,
        k=3
    )

    print("\nRetrieved documents:\n")

    for index, document in enumerate(results, start=1):
        print(f"Result {index}")
        print(document.page_content)
        print("Metadata:", document.metadata)
        print("-" * 50)


if __name__ == "__main__":
    test_retrieval()
