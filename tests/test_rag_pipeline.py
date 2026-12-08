
from app.rag.pipeline import ask_question


def test_rag_pipeline():
    question = "Summarize the main information in the uploaded document."

    result = ask_question(question)

    print("\nQuestion:")
    print(result["question"])

    print("\nGenerated answer:")
    print(result["answer"])

    print("\nSources:")

    for source in result["sources"]:
        print(f"Filename: {source['filename']}")
        print(f"Content: {source['content'][:200]}")
        print("-" * 50)


if __name__ == "__main__":
    test_rag_pipeline()
