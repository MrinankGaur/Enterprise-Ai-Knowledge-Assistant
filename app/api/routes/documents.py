import shutil
from pathlib import Path
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    Query,
    HTTPException,
    UploadFile,
    File
)
from sqlalchemy.orm import Session

from app.db.postgres import get_db
from app.models.document import Document
from app.schemas.document import DocumentResponse, UploadResponse
from app.services.ingestion import ingest_document


router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)


@router.get("/", response_model=list[DocumentResponse])
def get_documents(
    db: Session = Depends(get_db),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100)
):
    documents = (
        db.query(Document)
        .order_by(Document.uploaded_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return documents

@router.get("/count")
def get_document_count(
    db: Session = Depends(get_db)
):
    count = db.query(Document).count()

    return {
        "total_documents": count
    }

@router.get("/{document_id}", response_model=DocumentResponse)
def get_document(
    document_id: str,
    db: Session = Depends(get_db)
):
    document = (
        db.query(Document)
        .filter(Document.document_id == document_id)
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail=f"Document with ID {document_id} not found"
        )

    return document


ALLOWED_EXTENSIONS = {
    ".pdf",
    ".txt",
    ".csv",
    ".docx",
    ".json"
}
MAX_UPLOAD_SIZE = 20 * 1024 * 1024  # 20 MB

@router.post("/upload", response_model=UploadResponse)
def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Filename is required"
        )

    # Parse the file extension and validate it
    filename = Path(file.filename.replace("\\", "/")).name

    if not filename:
        raise HTTPException(
            status_code=400,
            detail="Invalid filename"
        )

    extension = Path(filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {extension}"
        )

    # Create the upload directory if it doesn't exist
    upload_dir = Path("data/uploads") / str(uuid4())
    upload_dir.mkdir(parents=True, exist_ok=True)

    file_path = upload_dir / filename

    try:
        # Save the uploaded file to the server
        file_size = 0

        with file_path.open("wb") as buffer:
            while chunk := file.file.read(1024 * 1024):

                file_size += len(chunk)

                if file_size > MAX_UPLOAD_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="File size exceeds the 20 MB limit"
                    )

                buffer.write(chunk)

        # Ingest the document
        result = ingest_document(
            file_path=str(file_path),
            db=db
        )

        return result
    
    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    finally:
        shutil.rmtree(upload_dir, ignore_errors=True)
        file.file.close()