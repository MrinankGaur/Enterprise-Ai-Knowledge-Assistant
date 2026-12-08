
from pathlib import Path
from uuid import uuid4, uuid5, NAMESPACE_URL

from app.services.document_loader import load_pdf
from app.services.text_splitter import split_documents
from app.rag.vector_store import get_vector_store


def ingest_pdf( file_path: str, document_id: str | None = None ) -> dict:

    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(f"File not found: {file_path}")

    # Generate a unique document ID if one isn't provided
    if document_id is None:
        document_id = str(uuid4())

    # 1. Load PDF
    documents = load_pdf(str(path))

    if not documents:
        raise ValueError("PDF contains no extractable text")

    # 2. Split into chunks
    chunks = split_documents(documents)

    if not chunks:
        raise ValueError("No chunks generated from PDF")

    # 3. Attach metadata to every chunk
    for chunk in chunks:
        chunk.metadata["document_id"] = document_id
        chunk.metadata["filename"] = path.name

    # 4. Generate deterministic chunk IDs
    chunk_ids = [
        str(uuid5(NAMESPACE_URL, f"{document_id}:{index}"))
        for index in range(len(chunks))
    ]

    # 5. Store in ChromaDB
    vector_store = get_vector_store()

    # Remove old chunks when re-indexing the same document
    vector_store.delete(
        where={"document_id": document_id}
    )

    vector_store.add_documents(
        documents=chunks,
        ids=chunk_ids
    )

    return {
        "document_id": document_id,
        "filename": path.name,
        "total_pages": len(documents),
        "total_chunks": len(chunks),
        "status": "indexed"
    }
