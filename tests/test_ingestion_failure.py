
from unittest.mock import patch
from uuid import uuid4

from app.db.postgres import SessionLocal
from app.models.document import Document
from app.rag.vector_store import get_document_collection
from app.services.ingestion import ingest_document


def test_ingestion_failure():

    db = SessionLocal()
    document_id = str(uuid4())

    try:
        # Simulate PostgreSQL commit failure
        with patch.object(
            db,
            "commit",
            side_effect=RuntimeError("Simulated PostgreSQL failure")
        ):
            try:
                ingest_document(
                    file_path="data/uploads/failure_recovery_test.txt",
                    db=db,
                    document_id=document_id
                )
            except RuntimeError as error:
                print("\nExpected failure:", error)
            else:
                raise AssertionError("Expected ingestion to fail")

        # Verify PostgreSQL has no document record
        db_record = db.query(Document).filter(
            Document.document_id == document_id
        ).first()

        # Verify ChromaDB has no remaining chunks
        collection = get_document_collection()

        chroma_results = collection.get(
            where={"document_id": document_id},
            include=["metadatas"]
        )

        remaining_chunks = len(chroma_results.get("ids", []))

        print("\nPostgreSQL record:", db_record)
        print("Remaining ChromaDB chunks:", remaining_chunks)

        assert db_record is None
        assert remaining_chunks == 0

        print("\nFailure recovery test PASSED!")

    finally:
        db.close()


if __name__ == "__main__":
    test_ingestion_failure()
