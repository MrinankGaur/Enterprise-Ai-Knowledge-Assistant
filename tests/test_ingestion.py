
from app.services.ingestion import ingest_document
from app.db.postgres import SessionLocal


def test_ingestion():

    db = SessionLocal()

    try:
        result = ingest_document(
            file_path="data/uploads/test_data_1.txt",
            db=db
        )

        print("\nIngestion result:\n")

        for key, value in result.items():
            print(f"{key}: {value}")

    finally:
        db.close()


if __name__ == "__main__":
    test_ingestion()
