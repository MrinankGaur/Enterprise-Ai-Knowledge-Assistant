
from app.services.ingestion import ingest_pdf


def test_ingestion():

    result = ingest_pdf(
        file_path="data/uploads/sample.pdf"
    )

    print("\nIngestion result:\n")

    for key, value in result.items():
        print(f"{key}: {value}")


if __name__ == "__main__":
    test_ingestion()

from app.services.ingestion import ingest_pdf


def test_ingestion():

    result = ingest_pdf(
        file_path="data/uploads/sample.pdf"
    )

    print("\nIngestion result:\n")

    for key, value in result.items():
        print(f"{key}: {value}")


if __name__ == "__main__":
    test_ingestion()
