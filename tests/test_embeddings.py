from app.services.embeddings import get_embedding_model


def test_embeddings():

    embeddings = get_embedding_model()

    text = "Employees are entitled to 20 days of annual paid leave."

    vector = embeddings.embed_query(text)

    print("Embedding dimensions:", len(vector))
    print("First five values:", vector[:5])


if __name__ == "__main__":
    test_embeddings()
