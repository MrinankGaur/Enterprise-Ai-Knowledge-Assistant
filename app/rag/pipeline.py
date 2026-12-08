
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import (
    RunnableLambda,
    RunnableParallel,
    RunnablePassthrough,
)
from langchain_core.output_parsers import StrOutputParser
from functools import lru_cache
from app.rag.vector_store import get_vector_store
from app.services.llm import get_llm


# 1. Define the prompt
prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        """You are an enterprise knowledge assistant.

Answer the user's question using ONLY the provided context.

Rules:
- Do not invent facts or information.
- If the context does not contain the answer, say that
  you could not find sufficient information.
- Give clear and concise answers.
- Use the provided source information where relevant.

Context:
{context}
"""
    ),
    ("human", "{question}"),
])


# 2. Format retrieved documents into context
def format_documents(documents) -> str:
    formatted_documents = []

    for document in documents:
        filename = document.metadata.get("filename", "Unknown")
        page = document.metadata.get("page")

        source = f"Source: {filename}"

        if page is not None:
            source += f", Page: {page + 1}"

        formatted_documents.append(
            f"{source}\n{document.page_content}"
        )

    return "\n\n---\n\n".join(formatted_documents)


# 3. Build the RAG chain
@lru_cache(maxsize=1)
def create_rag_chain():
    vector_store = get_vector_store()
    llm = get_llm()

    retriever = vector_store.as_retriever(
        search_kwargs={"k": 5}
    )

    def retrieve_and_prepare(question: str) -> dict:
        # Retrieve documents only once
        documents = retriever.invoke(question)

        return {
            "question": question,
            "context": format_documents(documents),
            "source_documents": documents,
        }

    rag_chain = (
        RunnableLambda(retrieve_and_prepare)
        | RunnablePassthrough.assign(
            answer=prompt | llm | StrOutputParser()
        )
    )

    return rag_chain


# 4. Public function to ask questions
def ask_question(question: str) -> dict:
    if not question.strip():
        raise ValueError("Question cannot be empty")

    rag_chain = create_rag_chain()
    result = rag_chain.invoke(question)

    return {
        "question": question,
        "answer": result["answer"],
        "sources": [
            {
                "filename": doc.metadata.get("filename", "Unknown"),
                "document_id": doc.metadata.get("document_id"),
                "content": doc.page_content,
                "page": doc.metadata.get("page"),
            }
            for doc in result["source_documents"]
        ],
    }
