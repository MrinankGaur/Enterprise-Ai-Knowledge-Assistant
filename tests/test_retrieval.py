
from app.rag.retriever import retrieve_documents


query = "What information is available in this document?"

# Test 1: Global retrieval
print("\n--- GLOBAL RETRIEVAL ---")

global_docs = retrieve_documents(query, k=5)

for doc in global_docs:
    print("Filename:", doc.metadata.get("filename"))
    print("Document ID:", doc.metadata.get("document_id"))
    print("Content:", doc.page_content[:150])
    print("-" * 50)


# Test 2: Document-specific retrieval
document_id = "6a8f296c-be84-4583-859c-7e4780d72774" # doc id of Mrinank_Gaur_CS_Resume.pdf

print("\n--- DOCUMENT-SPECIFIC RETRIEVAL ---")

filtered_docs = retrieve_documents(
    query,
    k=5,
    document_id=document_id
)

for doc in filtered_docs:
    print("Filename:", doc.metadata.get("filename"))
    print("Document ID:", doc.metadata.get("document_id"))
    print("Content:", doc.page_content[:150])
    print("-" * 50)


# Test 3: Verify filtering
assert all(
    doc.metadata.get("document_id") == document_id
    for doc in filtered_docs
), "Metadata filtering failed!"

print("Metadata filtering verified!")
