
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict


class DocumentResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    document_id: str
    filename: str
    file_type: str
    uploaded_at: datetime
    
class UploadResponse(BaseModel):

    document_id: str
    filename: str
    file_type: str | None = None

    status: Literal["indexed", "already_indexed"]
    duplicate: bool

    total_documents: int | None = None
    total_chunks: int | None = None

