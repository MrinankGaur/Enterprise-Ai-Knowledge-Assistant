import json
from pathlib import Path

from langchain_community.document_loaders import (
    PyPDFLoader,
    TextLoader,
    CSVLoader,
    Docx2txtLoader,
    JSONLoader,
)
from langchain_core.documents import Document
from zipfile import BadZipFile
from pypdf.errors import PdfReadError


def document_loader(file_path: str) -> list[Document]:
    """
    Load a supported document and extract its content.
    """

    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(f"File not found: {file_path}")

    match path.suffix.lower():
        case ".pdf":
            loader = PyPDFLoader(str(path))

        case ".txt":
            loader = TextLoader(str(path), encoding="utf-8")

        case ".csv":
            loader = CSVLoader(str(path), encoding="utf-8")

        case ".docx":
            loader = Docx2txtLoader(str(path))

        case ".json":
            loader = JSONLoader(
                file_path=str(path),
                jq_schema=".",
                text_content=False,
            )

        case _:
            raise ValueError(
                f"Unsupported file type: {path.suffix}"
            )

    try:
        return loader.load()

    except (
    PdfReadError,
    UnicodeDecodeError,
    BadZipFile,
    ValueError,
    json.JSONDecodeError
    ) as error:
        raise ValueError(
            f"Invalid or corrupted document: {path.name}"
        ) from error
