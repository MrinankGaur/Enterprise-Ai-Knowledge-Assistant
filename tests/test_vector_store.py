from app.rag.vector_store import get_vector_store


def test_vector_store():

    vector_store = get_vector_store()

    documents = [
        "Employees receive 20 days of annual paid leave.",
        "The company provides health insurance to all employees.",
        "Employees can work remotely twice a week."
    ]

    vector_store.add_texts(documents)

    results = vector_store.similarity_search(
        "How many vacation days do employees receive?",
        k=2
    )

    for result in results:
        print(result.page_content)


if __name__ == "__main__":
    test_vector_store()
