
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from app.rag.pipeline import ask_question

app = FastAPI(
    title="Enterprise AI Knowledge Assistant",
    version="1.0.0"
)


class QuestionRequest(BaseModel):
    question: str
    document_id: str | None = None


@app.get("/")
def health_check():
    return {
        "status": "running",
        "message": "Enterprise AI Knowledge Assistant"
    }


@app.post("/ask")
def ask(request: QuestionRequest):
    try:
        return ask_question(
            request.question,
            request.document_id
        )
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
