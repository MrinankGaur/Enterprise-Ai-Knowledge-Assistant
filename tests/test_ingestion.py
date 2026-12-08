
from app.services.ingestion import ingest_document


def test_ingestion():

    result = ingest_document(
        file_path="data/uploads/mrinank.txt"
    )

    print("\nIngestion result:\n")

    for key, value in result.items():
        print(f"{key}: {value}")


if __name__ == "__main__":
    test_ingestion()