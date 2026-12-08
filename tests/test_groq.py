
from app.services.llm import get_llm


def test_groq_connection():
    llm = get_llm()

    response = llm.invoke(
        "Explain Retrieval Augmented Generation (RAG) "
        "in three simple sentences."
    )

    print("\nGroq response:\n")
    print(response.content)


if __name__ == "__main__":
    test_groq_connection()
