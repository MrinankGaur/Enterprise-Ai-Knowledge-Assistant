
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type Source = {
  filename: string;
  document_id: string;
  content: string;
  page: number | null;
};

export type AskResponse = {
  question: string;
  answer: string;
  sources: Source[];
};

export type Document = {
  document_id: string;
  filename: string;
  file_type: string;
  uploaded_at: string;
};

export type UploadResponse = {
  document_id: string;
  filename: string;
  file_type: string | null;
  status: "indexed" | "already_indexed";
  duplicate: boolean;
  total_documents: number | null;
  total_chunks: number | null;
};

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);

    throw new Error(
      errorData?.detail || `Request failed: ${response.status}`
    );
  }

  return response.json();
}

export async function askQuestion(
  question: string,
  documentId?: string
): Promise<AskResponse> {
  if (!API_URL) {
    throw new Error("API URL is not configured");
  }

  const response = await fetch(`${API_URL}/ask`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question,
      document_id: documentId ?? null,
    }),
  });

  return handleResponse<AskResponse>(response);
}

export async function getDocuments(): Promise<Document[]> {
  if (!API_URL) {
    throw new Error("API URL is not configured");
  }

  const response = await fetch(`${API_URL}/documents/`);

  return handleResponse<Document[]>(response);
}

export async function uploadDocument(
  file: File
): Promise<UploadResponse> {
  if (!API_URL) {
    throw new Error("API URL is not configured");
  }

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/documents/upload`, {
    method: "POST",
    body: formData,
  });

  return handleResponse<UploadResponse>(response);
}
