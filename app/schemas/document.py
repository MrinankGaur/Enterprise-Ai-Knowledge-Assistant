
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class DocumentResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    document_id: str
    filename: str
    file_type: str
    uploaded_at: datetime
