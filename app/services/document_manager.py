
import hashlib
from pathlib import Path

from sqlalchemy.orm import Session

from app.models.document import Document
from app.rag.vector_store import get_document_collection


def calculate_file_hash(file_path: str) -> str:
    """Calculate the SHA-256 hash of a file."""

    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(file_path)

    sha256 = hashlib.sha256()

    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(8192), b""):
            sha256.update(chunk)

    return sha256.hexdigest()


def find_existing_document(
    db: Session,
    file_hash: str
) -> dict | None:

    # 1. Check PostgreSQL first
    document = db.query(Document).filter(
        Document.file_hash == file_hash
    ).first()

    if document:
        return {
            "document_id": document.document_id,
            "filename": document.filename,
            "file_hash": document.file_hash
        }

    # 2. Temporary fallback for older ChromaDB documents
    collection = get_document_collection()

    results = collection.get(
        where={"file_hash": file_hash},
        limit=1,
        include=["metadatas"]
    )

    metadatas = results.get("metadatas", [])

    if not metadatas:
        return None

    metadata = metadatas[0]

    return {
        "document_id": metadata.get("document_id"),
        "filename": metadata.get("filename"),
        "file_hash": metadata.get("file_hash")
    }
