
const API_URL = process.env.NEXT_PUBLIC_API_URL;

// -------------------------
// Existing types
// -------------------------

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

// -------------------------
// Conversation types
// -------------------------

export type Conversation = {
  conversation_id: string;
  title: string;
  created_at: string;
  updated_at: string;
};

export type Message = {
  message_id: string;
  role: "user" | "assistant";
  content: string;
  sources: Source[] | null;
  created_at: string;
};

export type ConversationDetail = Conversation & {
  messages: Message[];
};

export type ConversationCreate = {
  title?: string;
};

export type MessageCreate = {
  role: "user" | "assistant";
  content: string;
  sources?: Source[] | null;
};

// -------------------------
// Response handler
// -------------------------

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);

    throw new Error(
      errorData?.detail || `Request failed: ${response.status}`
    );
  }

  return response.json();
}

function getApiUrl(): string {
  if (!API_URL) {
    throw new Error("API URL is not configured");
  }

  return API_URL;
}

// -------------------------
// Existing RAG API
// -------------------------

export async function askQuestion(
  question: string,
  documentId?: string
): Promise<AskResponse> {
  const response = await fetch(`${getApiUrl()}/ask`, {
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

// -------------------------
// Existing document API
// -------------------------

export async function getDocuments(): Promise<Document[]> {
  const response = await fetch(`${getApiUrl()}/documents/`);

  return handleResponse<Document[]>(response);
}

export async function uploadDocument(
  file: File
): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${getApiUrl()}/documents/upload`, {
    method: "POST",
    body: formData,
  });

  return handleResponse<UploadResponse>(response);
}

// -------------------------
// Conversation API
// -------------------------

// Create a new conversation
export async function createConversation(
  data: ConversationCreate = {}
): Promise<Conversation> {
  const response = await fetch(`${getApiUrl()}/conversations/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return handleResponse<Conversation>(response);
}

// Get all conversations
export async function getConversations(): Promise<Conversation[]> {
  const response = await fetch(`${getApiUrl()}/conversations/`);

  return handleResponse<Conversation[]>(response);
}

// Get one conversation with its messages
export async function getConversation(
  conversationId: string
): Promise<ConversationDetail> {
  const response = await fetch(
    `${getApiUrl()}/conversations/${conversationId}`
  );

  return handleResponse<ConversationDetail>(response);
}

// Save a message to a conversation
export async function addMessage(
  conversationId: string,
  data: MessageCreate
): Promise<Message> {
  const response = await fetch(
    `${getApiUrl()}/conversations/${conversationId}/messages`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  return handleResponse<Message>(response);
}

// Delete a conversation
export async function deleteConversation(
  conversationId: string
): Promise<void> {
  const response = await fetch(
    `${getApiUrl()}/conversations/${conversationId}`,
    {
      method: "DELETE",
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);

    throw new Error(
      errorData?.detail || `Request failed: ${response.status}`
    );
  }
}
