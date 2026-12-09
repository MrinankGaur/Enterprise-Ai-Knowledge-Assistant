
from app.rag.pipeline import ask_question


document_id = "6a8f296c-be84-4583-859c-7e4780d72774"

# Test 1: Global retrieval
print("\n--- GLOBAL RAG ---")

global_result = ask_question(
    "What is an enterprise knowledge assistant?"
)

print("Answer:", global_result["answer"])

for source in global_result["sources"]:
    print("Source:", source["filename"])
    print("Document ID:", source["document_id"])


# Test 2: Document-specific retrieval
print("\n--- FILTERED RAG ---")

filtered_result = ask_question(
    "What is an enterprise knowledge assistant?",
    document_id=document_id
)

print("Answer:", filtered_result["answer"])

for source in filtered_result["sources"]:
    print("Source:", source["filename"])
    print("Document ID:", source["document_id"])

# Verify document filtering
assert all(
    source["document_id"] == document_id
    for source in filtered_result["sources"]
)

print("\nRAG metadata filtering verified!")
