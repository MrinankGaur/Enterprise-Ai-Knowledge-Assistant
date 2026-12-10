
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.rag.pipeline import ask_question
from app.api.routes.documents import router as documents_router
from app.api.routes.conversations import router as conversations_router

app = FastAPI(
    title="Enterprise AI Knowledge Assistant",
    version="1.0.0"
)

# Allow requests from the Next.js development server
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://172.16.0.2:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(documents_router)
app.include_router(conversations_router)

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
