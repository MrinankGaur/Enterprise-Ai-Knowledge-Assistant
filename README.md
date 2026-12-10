# Enterprise AI Knowledge Assistant

An AI-powered enterprise knowledge platform that turns uploaded documents into a searchable knowledge base. Users can ask natural-language questions and receive answers grounded in relevant document content through Retrieval-Augmented Generation (RAG).

Built with **FastAPI, Next.js, PostgreSQL, ChromaDB, LangChain, Hugging Face Embeddings, and Groq**.

## Screenshots

### Chat workspace

The chat interface provides a conversational entry point to the indexed knowledge base.

![Chat welcome screen](screenshots/chat-welcome.webp)

### RAG-powered answer with sources

Answers are accompanied by retrieved source references, helping users inspect the document context used to generate a response.

![Chat response with retrieved sources](screenshots/chat-rag-response.webp)

### Document library

Browse and search indexed documents from the document management workspace.

![Document library](screenshots/document-library.webp)

### Document upload

Upload supported files through the document library interface.

![Document upload interface](screenshots/document-upload.webp)

![Document library with upload area](screenshots/document-library-upload.webp)

---

## Features

- **Multi-format ingestion:** PDF, DOCX, TXT, CSV, and JSON.
- **Retrieval-Augmented Generation:** Retrieve relevant document chunks and use them as context for LLM responses.
- **Semantic search:** Hugging Face embeddings with persistent ChromaDB vector storage.
- **Source attribution:** Return document names, page information, and retrieved content with answers.
- **Document management:** Upload, search, list, and inspect indexed documents.
- **Duplicate detection:** SHA-256 file hashing prevents repeated ingestion of the same file.
- **Metadata filtering:** Restrict retrieval to a specific document using its document ID.
- **Persistent conversations:** Store conversations, messages, and source metadata in PostgreSQL.
- **Conversation history:** Reopen previous conversations and restore their messages.
- **REST API:** FastAPI endpoints with interactive OpenAPI documentation.

## Architecture

The application is organized into a Next.js frontend, FastAPI API layer, modular document and conversation services, RAG components, and dedicated persistence systems.

```mermaid
flowchart TB
    U[User]

    subgraph FE[Frontend - Next.js]
        CHAT[Chat workspace]
        DOCUI[Document library]
        HISTORY[Conversation history]
        CLIENT[Frontend API client]
        CHAT --> CLIENT
        DOCUI --> CLIENT
        HISTORY --> CLIENT
    end

    subgraph BE[Backend - FastAPI]
        API[REST API routes]
        DS[Document services]
        CS[Conversation services]
        RAG[RAG pipeline]
        API --> DS
        API --> CS
        API --> RAG
    end

    subgraph AI[AI and retrieval]
        LOAD[Document loaders]
        CHUNK[Text chunking]
        EMBED[Hugging Face embeddings]
        RETRIEVE[Vector retrieval]
        LLM[Groq LLM]
        LOAD --> CHUNK --> EMBED
        RETRIEVE --> LLM
    end

    subgraph DB[Persistence]
        PG[(PostgreSQL)]
        CHROMA[(ChromaDB)]
    end

    U --> FE
    CLIENT <--> API
    DS --> LOAD
    EMBED --> CHROMA
    RETRIEVE <--> CHROMA
    LLM --> RAG
    CS <--> PG
    DS <--> PG
```

## RAG question-answering flow

```mermaid
flowchart TD
    A[User submits a question] --> B[FastAPI /ask endpoint]
    B --> C[Generate query embedding]
    C --> D[Search ChromaDB]
    D --> E[Retrieve relevant document chunks]
    E --> F[Build context-aware prompt]
    F --> G[Groq-hosted GPT-OSS 120B]
    G --> H[Generate answer]
    H --> I[Return answer and source metadata]
    I --> J[Render answer and sources in Next.js]
```

## Document ingestion flow

```mermaid
flowchart TD
    A[Upload document] --> B[Validate file and size]
    B --> C[Calculate SHA-256 hash]
    C --> D{Already indexed?}
    D -- Yes --> E[Return existing document record]
    D -- No --> F[Extract text with format-specific loader]
    F --> G[Split text into chunks]
    G --> H[Attach document metadata]
    H --> I[Generate embeddings]
    I --> J[Store vectors in ChromaDB]
    J --> K[Store document metadata in PostgreSQL]
    K --> L[Return ingestion result]
```

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16, React, TypeScript |
| Styling | Tailwind CSS, Lucide React |
| Backend | Python 3.13, FastAPI |
| Validation | Pydantic |
| ORM | SQLAlchemy |
| Relational database | PostgreSQL |
| Vector database | ChromaDB |
| AI orchestration | LangChain |
| LLM inference | Groq API |
| Generation model | `openai/gpt-oss-120b` |
| Embedding model | `sentence-transformers/all-MiniLM-L6-v2` |
| Python environment | uv |
| Testing | Pytest |

## Data storage

**PostgreSQL** stores structured application data:
- Document metadata and file hashes.
- Conversation records and titles.
- Message content, roles, timestamps, and retrieved source metadata.

**ChromaDB** stores embedded document chunks in the persistent `enterprise_documents` collection and supports semantic retrieval with document metadata filters.

## Project structure

```text
enterprise-ai-knowledge-assistant/
├── app/
│   ├── api/routes/
│   │   ├── documents.py
│   │   └── conversations.py
│   ├── core/
│   ├── db/
│   ├── models/
│   ├── rag/
│   │   ├── pipeline.py
│   │   ├── retriever.py
│   │   └── vector_store.py
│   ├── schemas/
│   ├── services/
│   └── main.py
├── data/
│   ├── chroma/
│   └── uploads/
├── tests/
├── frontend/
│   ├── app/
│   │   ├── components/
│   │   ├── documents/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── lib/
│   └── package.json
├── .env.example
├── pyproject.toml
├── requirements.txt
└── uv.lock
```

## API overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Backend welcome/health response |
| `POST` | `/ask` | Ask a question using the RAG pipeline |
| `GET` | `/documents/` | List indexed documents |
| `GET` | `/documents/count` | Get indexed document count |
| `GET` | `/documents/{document_id}` | Get document details |
| `POST` | `/documents/upload` | Upload and index a document |
| `POST` | `/conversations/` | Create a conversation |
| `GET` | `/conversations/` | List conversations |
| `GET` | `/conversations/{conversation_id}` | Get a conversation and its messages |
| `POST` | `/conversations/{conversation_id}/messages` | Save a conversation message |
| `DELETE` | `/conversations/{conversation_id}` | Delete a conversation |

Interactive API documentation is available at `/docs` when the backend is running.

## Getting started

### Prerequisites

- Python 3.13
- Node.js and npm
- PostgreSQL
- A Groq API key
- [uv](https://docs.astral.sh/uv/)

### 1. Clone the repository

```bash
git clone https://github.com/MrinankGaur/Enterprise-Ai-Knowledge-Assistant.git
cd Enterprise-Ai-Knowledge-Assistant
```

### 2. Configure the backend

Install Python dependencies:

```bash
uv sync
```

Create a `.env` file in the repository root:

```env
GROQ_API_KEY=your_groq_api_key
DATABASE_URL=postgresql+psycopg://username:password@localhost:5432/knowledge_assistant
CHROMA_PERSIST_DIRECTORY=data/chroma
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
```

Create the PostgreSQL database specified in `DATABASE_URL`, then initialize the SQLAlchemy tables:

```bash
uv run python -c "from app.db.postgres import Base, engine; import app.models; Base.metadata.create_all(bind=engine); print('Database initialized')"
```

### 3. Start the backend

From the repository root:

```bash
uv run uvicorn app.main:app --reload
```

Backend: `http://localhost:8000`  
Swagger UI: `http://localhost:8000/docs`

### 4. Configure and start the frontend

In a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start Next.js:

```bash
npm run dev
```

Frontend: `http://localhost:3000`

## Tests

Run the backend test suite from the repository root:

```bash
uv run pytest
```

## Design considerations

- **Separate storage responsibilities:** PostgreSQL handles relational application data; ChromaDB handles vector retrieval.
- **Modular backend:** API routes, schemas, services, database models, and RAG logic are separated.
- **Duplicate protection:** File hashes are checked before processing and indexing.
- **Traceable answers:** Retrieved source metadata is returned with generated responses.
- **Persistent chat:** Conversation history is stored server-side rather than relying on browser state.

## Potential future improvements

- Conversation-aware RAG with summarization and long-term context.
- Hybrid retrieval combining semantic and keyword search.
- Query rewriting and retrieval optimization.
- Streaming LLM responses.
- Document-specific chat.
- Authentication and multi-user workspaces.
- Document deletion and re-indexing workflows.
- Deployment, observability, and production monitoring.

## License

This project is currently intended as a personal portfolio and learning project.
