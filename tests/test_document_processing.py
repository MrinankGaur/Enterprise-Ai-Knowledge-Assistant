
from app.services.document_loader import load_pdf
from app.services.text_splitter import split_documents


def test_document_processing():

    file_path = "data/uploads/Mrinank_Gaur_CS_Resume.pdf"

    # Load PDF
    documents = load_pdf(file_path)

    print(f"Total pages: {len(documents)}")

    # Split into chunks
    chunks = split_documents(documents)

    print(f"Total chunks: {len(chunks)}")

    # Inspect first chunk
    if chunks:
        print("\nFirst chunk:")
        print(chunks[0].page_content)

        print("\nMetadata:")
        print(chunks[0].metadata)


if __name__ == "__main__":
    test_document_processing()
