from app.rag.vector_store import get_document_collection
import hashlib
from pathlib import Path


def calculate_file_hash(file_path: str) -> str:
    """
    Calculate the SHA-256 hash of a file.
    """

    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(file_path)

    sha256 = hashlib.sha256()

    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(8192), b""):
            sha256.update(chunk)

    return sha256.hexdigest()



from app.rag.vector_store import get_vector_store


def find_existing_document(file_hash: str) -> dict | None:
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
