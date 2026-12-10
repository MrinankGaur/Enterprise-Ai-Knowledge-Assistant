# Enterprise AI Knowledge Assistant

An AI-powered enterprise knowledge management platform that enables users to upload documents, retrieve relevant information through semantic search, and receive context-grounded answers using Retrieval-Augmented Generation (RAG).

Built with **FastAPI, Next.js, PostgreSQL, ChromaDB, LangChain, and Groq**.

---

## Overview

Enterprise AI Knowledge Assistant transforms unstructured documents into a searchable knowledge base.

Users can upload documents in multiple formats, ask natural-language questions, and receive AI-generated answers grounded in relevant document content. Retrieved sources are presented alongside responses to improve transparency and traceability.

The application also provides persistent conversation history, allowing users to revisit previous conversations and continue where they left off.

### Key Features

- **Multi-format document ingestion:** Supports PDF, DOCX, TXT, CSV, and JSON.
- **Retrieval-Augmented Generation:** Generates context-aware answers using retrieved document chunks.
- **Semantic search:** Uses Hugging Face embeddings and ChromaDB for vector-based retrieval.
- **Document metadata management:** Stores document metadata and indexing information in PostgreSQL.
- **Source attribution:** Displays relevant document excerpts and source metadata alongside AI responses.
- **Persistent conversations:** Saves conversations and messages in PostgreSQL.
- **Conversation history:** Browse, reopen, and continue previous conversations.
- **Document management interface:** Upload, search, and browse indexed documents.
- **Duplicate detection:** Uses SHA-256 file hashing to identify previously indexed documents.
- **Document-specific retrieval:** Supports filtering retrieval by document ID.
- **REST API:** Exposes backend functionality through FastAPI endpoints.

---

## System Architecture

The application follows a modular full-stack architecture with separate frontend, API, business logic, AI processing, and persistence layers.

```mermaid
flowchart TB
    U["User"]

    subgraph FRONTEND["Frontend — Next.js"]
        UI["Chat Interface"]
        DOC["Document Library"]
        HISTORY["Conversation History"]
        API_CLIENT["API Client"]
    end

    subgraph BACKEND["Backend — FastAPI"]
        ROUTES["API Routes"]
        DOC_SERVICE["Document Services"]
        CONV_SERVICE["Conversation Services"]
        RAG["RAG Pipeline"]
    end

    subgraph AI["AI Processing"]
        LOADER["Document Loaders"]
        SPLITTER["Text Chunking"]
        EMBED["Hugging Face Embeddings"]
        RETRIEVER["Semantic Retriever"]
        LLM["Groq LLM"]
    end

    subgraph STORAGE["Persistence Layer"]
        PG[("PostgreSQL")]
        CHROMA[("ChromaDB")]
        FILES["Temporary Upload Storage"]
    end

    U --> UI
    U --> DOC
    U --> HISTORY

    UI --> API_CLIENT
    DOC --> API_CLIENT
    HISTORY --> API_CLIENT

    API_CLIENT --> ROUTES

    ROUTES --> DOC_SERVICE
    ROUTES --> CONV_SERVICE
    ROUTES --> RAG

    DOC_SERVICE --> FILES
    DOC_SERVICE --> LOADER
    LOADER --> SPLITTER
    SPLITTER --> EMBED
    EMBED --> CHROMA
    DOC_SERVICE --> PG

    RAG --> RETRIEVER
    RETRIEVER --> CHROMA
    RETRIEVER --> LLM

    LLM --> RAG
    RAG --> ROUTES

    CONV_SERVICE --> PG
    ROUTES --> API_CLIENT
```

### Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16, React, TypeScript |
| Styling | Tailwind CSS, Lucide React |
| Backend | Python 3.13, FastAPI |
| API validation | Pydantic |
| ORM | SQLAlchemy |
| Primary database | PostgreSQL |
| Vector database | ChromaDB |
| AI orchestration | LangChain |
| LLM inference | Groq API |
| Generation model | `openai/gpt-oss-120b` |
| Embedding model | `sentence-transformers/all-MiniLM-L6-v2` |
| Package management | uv, npm |
| Testing | Pytest |

---

## Retrieval-Augmented Generation (RAG)

The application uses Retrieval-Augmented Generation to provide answers grounded in the contents of uploaded documents.

Instead of relying exclusively on the LLM's pretrained knowledge, the system retrieves relevant document chunks and supplies them as context during answer generation.

### Question Answering Pipeline

```mermaid
flowchart TD
    A["User submits a question"]
    B["FastAPI /ask endpoint"]
    C["Generate query embedding"]
    D["ChromaDB semantic search"]
    E["Retrieve relevant document chunks"]
    F["Construct context-aware prompt"]
    G["Groq LLM — GPT-OSS 120B"]
    H["Generate grounded response"]
    I["Return answer and source metadata"]
    J["Display response in Next.js"]

    A --> B --> C --> D --> E
    E --> F --> G --> H --> I --> J
```

### RAG Workflow

1. The user submits a natural-language question.
2. FastAPI receives the request through the `/ask` endpoint.
3. The retriever performs semantic similarity search against ChromaDB.
4. Relevant document chunks are retrieved.
5. The retrieved context is incorporated into the LLM prompt.
6. Groq-hosted GPT-OSS 120B generates the response.
7. The backend returns the answer along with source metadata.
8. The frontend displays the answer and supporting sources.

Retrieval supports an optional `document_id` filter, allowing searches to be restricted to a particular document.

---

## Document Ingestion Pipeline

The ingestion pipeline converts uploaded files into searchable vector representations.

```mermaid
flowchart TD
    A["Document Upload"]
    B["File Validation"]
    C["SHA-256 Hash Calculation"]
    D{"Already Indexed?"}
    E["Return Existing Document"]
    F["Document Loader"]
    G["Text Extraction"]
    H["Text Chunking"]
    I["Attach Metadata"]
    J["Generate Embeddings"]
    K["Store Vectors in ChromaDB"]
    L["Store Metadata in PostgreSQL"]
    M["Return Ingestion Result"]

    A --> B --> C --> D
    D -->|Yes| E
    D -->|No| F
    F --> G --> H --> I --> J --> K --> L --> M
```

### Ingestion Steps

1. Validate the uploaded file.
2. Calculate its SHA-256 hash.
3. Check PostgreSQL for an existing document with the same hash.
4. Extract text using format-specific document loaders.
5. Split extracted content into smaller chunks.
6. Attach metadata to each chunk.
7. Generate deterministic chunk identifiers.
8. Generate vector embeddings.
9. Store document chunks and embeddings in ChromaDB.
10. Store document metadata in PostgreSQL.

The ingestion process includes duplicate detection and compensating cleanup when persistence fails.

### Supported File Formats

| Format | Loader |
|---|---|
| PDF | PyPDFLoader |
| DOCX | Docx2txtLoader |
| TXT | TextLoader |
| CSV | CSVLoader |
| JSON | JSONLoader |

---

## Database Architecture

The application uses PostgreSQL for structured application data and ChromaDB for vector storage.

### PostgreSQL

PostgreSQL stores document metadata and persistent conversation history.

**Documents**
- Document ID
- Filename
- File type
- SHA-256 file hash
- Upload timestamp

**Conversations**
- Internal database ID
- Public conversation UUID
- Conversation title
- Creation timestamp
- Last updated timestamp

**Messages**
- Message ID
- Associated conversation ID
- Message role
- Message content
- Retrieved source metadata
- Creation timestamp

### Entity Relationship Diagram

```mermaid
erDiagram
    CONVERSATIONS ||--o{ MESSAGES : contains

    CONVERSATIONS {
        int id PK
        uuid conversation_id UK
        string title
        datetime created_at
        datetime updated_at
    }

    MESSAGES {
        int id PK
        uuid message_id UK
        int conversation_id FK
        string role
        text content
        json sources
        datetime created_at
    }

    DOCUMENTS {
        int id PK
        uuid document_id UK
        string filename
        string file_type
        string file_hash UK
        datetime uploaded_at
    }
```

### ChromaDB

ChromaDB stores embedded document chunks in a persistent vector collection.

- Collection: `enterprise_documents`
- Embedding model: `sentence-transformers/all-MiniLM-L6-v2`
- Supports semantic similarity retrieval.
- Supports metadata filtering by document ID.

---

## Conversation Persistence

Conversations and messages are stored independently of the frontend session.

The conversation workflow:

```mermaid
flowchart TD
    A["User starts a conversation"]
    B["Create conversation in PostgreSQL"]
    C["Save user message"]
    D["Execute RAG pipeline"]
    E["Generate assistant response"]
    F["Save assistant response and sources"]
    G["Refresh conversation history"]
    H["User reopens conversation"]
    I["Fetch conversation and messages"]
    J["Restore chat interface"]

    A --> B --> C --> D --> E --> F --> G
    G --> H --> I --> J
```

Conversation records use public UUIDs for frontend/API identification, while messages reference the internal conversation database ID.

The frontend can reopen saved conversations through their conversation-specific URL.

---

## Project Structure

```text
enterprise-ai-knowledge-assistant/
│
├── app/
│   ├── api/
│   │   └── routes/
│   │       ├── documents.py
│   │       └── conversations.py
│   │
│   ├── core/
│   │   └── config.py
│   │
│   ├── db/
│   │   └── postgres.py
│   │
│   ├── models/
│   │   ├── document.py
│   │   └── conversation.py
│   │
│   ├── rag/
│   │   ├── pipeline.py
│   │   ├── retriever.py
│   │   └── vector_store.py
│   │
│   ├── schemas/
│   │   ├── document.py
│   │   └── conversation.py
│   │
│   ├── services/
│   │   ├── document_loader.py
│   │   ├── document_manager.py
│   │   ├── embeddings.py
│   │   ├── ingestion.py
│   │   ├── llm.py
│   │   ├── text_splitter.py
│   │   └── conversation_manager.py
│   │
│   └── main.py
│
├── data/
│   ├── chroma/
│   └── uploads/
│
├── tests/
│
├── frontend/
│   ├── app/
│   │   ├── components/
│   │   │   ├── chat/
│   │   │   └── documents/
│   │   ├── documents/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── lib/
│   │   └── api.ts
│   │
│   └── package.json
│
├── .env.example
├── .gitignore
├── pyproject.toml
├── requirements.txt
└── uv.lock
```

---

## API Endpoints

The backend exposes REST APIs through FastAPI.

### General

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend health/welcome response |
| POST | `/ask` | Submit a question to the RAG pipeline |

### Documents

| Method | Endpoint | Description |
|---|---|---|
| GET | `/documents/` | Retrieve indexed documents |
| GET | `/documents/count` | Get document count |
| GET | `/documents/{document_id}` | Retrieve document details |
| POST | `/documents/upload` | Upload and index a document |

The document listing endpoint supports pagination through `skip` and `limit`.

### Conversations

| Method | Endpoint | Description |
|---|---|---|
| POST | `/conversations/` | Create a conversation |
| GET | `/conversations/` | List conversations |
| GET | `/conversations/{conversation_id}` | Retrieve conversation and messages |
| POST | `/conversations/{conversation_id}/messages` | Save a message |
| DELETE | `/conversations/{conversation_id}` | Delete a conversation |

Interactive API documentation is available through FastAPI Swagger UI.

---

## Getting Started

### Prerequisites

- Python 3.13
- Node.js and npm
- PostgreSQL
- Groq API key
- uv package manager

### 1. Clone the repository

```bash
git clone https://github.com/MrinankGaur/Enterprise-Ai-Knowledge-Assistant.git

cd Enterprise-Ai-Knowledge-Assistant
```

### 2. Set up the backend

Install dependencies:

```bash
uv sync
```

If using `requirements.txt` instead:

```bash
uv pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
DATABASE_URL=postgresql+psycopg://username:password@localhost:5432/knowledge_assistant

CHROMA_PERSIST_DIRECTORY=data/chroma
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
```

Configure PostgreSQL and ensure the database exists before starting the backend.

### 4. Initialize database tables

The application uses SQLAlchemy models.

Create the tables:

```bash
uv run python -c "from app.db.postgres import Base, engine; import app.models; Base.metadata.create_all(bind=engine); print('Database initialized')"
```

### 5. Start the backend

From the project root:

```bash
uv run uvicorn app.main:app --reload
```

Backend:

```text
http://localhost:8000
```

Swagger documentation:

```text
http://localhost:8000/docs
```

### 6. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 7. Start the frontend

```bash
npm run dev
```

Frontend:

```text
http://localhost:3000
```

---

## Testing

The backend includes Pytest coverage for core functionality, including:

- Document ingestion
- Document management
- Vector retrieval
- Metadata filtering
- Database operations
- Ingestion failure handling

Run the test suite:

```bash
uv run pytest
```

---

## Design Decisions

| Component | Design choice | Reason |
|---|---|---|
| FastAPI | REST API backend | Async-capable API framework with automatic OpenAPI documentation |
| PostgreSQL | Relational persistence | Structured metadata and durable conversation storage |
| ChromaDB | Vector database | Semantic retrieval over embedded document chunks |
| LangChain | LLM orchestration | Integrates document processing, embeddings, retrieval, and model calls |
| Groq | LLM inference | Hosted inference for response generation |
| Hugging Face | Embeddings | Converts document chunks and queries into vector representations |
| Next.js | Frontend framework | Component-based interface with App Router |
| SQLAlchemy | ORM | Structured database models and relationships |

---

## Future Improvements

Potential future enhancements include:

- Conversation-aware RAG with summarization and long-term conversational context.
- Hybrid retrieval combining semantic and keyword search.
- Query rewriting and optimization.
- Streaming LLM responses.
- Document-specific chat.
- Authentication and multi-user workspaces.
- Document deletion and re-indexing.
- Deployment and production monitoring.

These are planned enhancements, not claims about current functionality.

---

## License

This project is currently intended as a personal portfolio and learning project.

---

**Built as a practical exploration of full-stack software engineering, document intelligence, vector databases, and Retrieval-Augmented Generation.**