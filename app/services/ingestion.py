import logging
from app.models.document import Document
from pathlib import Path
from uuid import uuid4, uuid5, NAMESPACE_URL
import time
from sqlalchemy.orm import Session
from app.services.document_loader import document_loader
from app.services.text_splitter import split_documents
from app.rag.vector_store import get_vector_store
from app.services.document_manager import (
    calculate_file_hash,
    find_existing_document,
)



logger = logging.getLogger(__name__)

def ingest_document(
    file_path: str,
    db: Session,
    document_id: str | None = None
) -> dict:

    start = time.perf_counter()

    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(file_path)

    # Calculate file hash
    file_hash = calculate_file_hash(str(path))

    # Check for duplicate
    existing_document = find_existing_document(
        db=db,
        file_hash=file_hash
    )

    if existing_document:
        print(f"Duplicate check: {time.perf_counter() - start:.2f}s")
        return {
            **existing_document,
            "status": "already_indexed",
            "duplicate": True
        }

    if document_id is None:
        document_id = str(uuid4())

    # Load document
    t1 = time.perf_counter()
    documents = document_loader(str(path))
    print(f"Document loading: {time.perf_counter() - t1:.2f}s")

    if not documents:
        raise ValueError("Document contains no extractable text")

    # Split documents
    t2 = time.perf_counter()
    chunks = split_documents(documents)
    print(f"Text splitting: {time.perf_counter() - t2:.2f}s")

    if not chunks:
        raise ValueError("No chunks generated")

    # Add metadata
    for chunk in chunks:
        chunk.metadata["document_id"] = document_id
        chunk.metadata["filename"] = path.name
        chunk.metadata["file_type"] = path.suffix.lower().lstrip(".")
        chunk.metadata["file_hash"] = file_hash

    chunk_ids = [
        str(uuid5(NAMESPACE_URL, f"{document_id}:{i}"))
        for i in range(len(chunks))
    ]

    # Initialize vector store
    t3 = time.perf_counter()
    vector_store = get_vector_store()
    print(f"Vector store initialization: {time.perf_counter() - t3:.2f}s")

    # Index documents
    
    # Index documents
   
    # Index documents
    t4 = time.perf_counter()

    try:
        # Store chunks in ChromaDB
        vector_store.add_documents(chunks, ids=chunk_ids)

        # Register document in PostgreSQL
        db_document = Document(
            document_id=document_id,
            filename=path.name,
            file_type=path.suffix.lower().lstrip("."),
            file_hash=file_hash
        )

        db.add(db_document)
        db.commit()

    except Exception:
        db.rollback()

        try:
            vector_store.delete(
                where={"document_id": document_id}
            )

            logger.warning(
                "Removed ChromaDB vectors for failed ingestion: %s",
                document_id
            )

        except Exception:
            logger.exception(
                "Failed to clean up ChromaDB vectors: %s",
                document_id
            )

        raise

    print(f"Embedding + storage: {time.perf_counter() - t4:.2f}s")



    return {
        "document_id": document_id,
        "filename": path.name,
        "file_type": path.suffix.lower().lstrip("."),
        "total_documents": len(documents),
        "total_chunks": len(chunks),
        "status": "indexed",
        "file_hash": file_hash,
        "duplicate": False,
    }
