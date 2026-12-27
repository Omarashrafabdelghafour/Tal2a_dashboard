import axiosInstance from "@/lib/axios";
import type {
  ChatApiResponse,
  ChatOptionsResponse,
  CreateGarmentTypePayload,
  CreateLexiconPayload,
  GarmentTypeItem,
  LexiconEntry,
  LexiconType,
  UpdateLexiconPayload,
} from "./types";

export function unwrapChatOptionsPayload(raw: unknown): ChatOptionsResponse {
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (
      "synonyms" in obj ||
      "brands" in obj ||
      "garmentTypes" in obj ||
      "sizes" in obj ||
      "genders" in obj ||
      "quickAsks" in obj
    ) {
      return obj as unknown as ChatOptionsResponse;
    }
    if (obj.body && typeof obj.body === "object") {
      return unwrapChatOptionsPayload(obj.body);
    }
    if (obj.data && typeof obj.data === "object") {
      return unwrapChatOptionsPayload(obj.data);
    }
  }
  return {};
}

export function unwrapChatApiPayload(raw: unknown): ChatApiResponse {
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if ("response" in obj || "products" in obj) {
      return obj as unknown as ChatApiResponse;
    }
    if (obj.body && typeof obj.body === "object") {
      return unwrapChatApiPayload(obj.body);
    }
    if (obj.data && typeof obj.data === "object") {
      return unwrapChatApiPayload(obj.data);
    }
    if (obj.result && typeof obj.result === "object") {
      return unwrapChatApiPayload(obj.result);
    }
  }
  return { response: "", products: [], image_urls: [] };
}

export async function getChatOptionsAPI(
  signal?: AbortSignal,
): Promise<ChatOptionsResponse> {
  const { data } = await axiosInstance.get<unknown>("/chat/options", { signal });
  return unwrapChatOptionsPayload(data);
}

export async function getChatLexiconAPI(
  type: LexiconType,
  signal?: AbortSignal,
): Promise<LexiconEntry[]> {
  const { data } = await axiosInstance.get<
    LexiconEntry[] | { body?: LexiconEntry[]; data?: LexiconEntry[] }
  >("/chat/lexicon", {
    params: { type },
    signal,
  });

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.body)) return data.body;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

export async function createChatLexiconAPI(
  payload: CreateLexiconPayload,
): Promise<LexiconEntry> {
  const { data } = await axiosInstance.post<
    LexiconEntry | { body: LexiconEntry }
  >("/chat/lexicon", payload);
  return "body" in data ? data.body : data;
}

export async function updateChatLexiconAPI({
  id,
  payload,
}: {
  id: string;
  payload: UpdateLexiconPayload;
}): Promise<LexiconEntry> {
  const { data } = await axiosInstance.patch<
    LexiconEntry | { body: LexiconEntry }
  >(`/chat/lexicon/${encodeURIComponent(id)}`, payload);
  return "body" in data ? data.body : data;
}

export async function deleteChatLexiconAPI(id: string): Promise<void> {
  await axiosInstance.delete(`/chat/lexicon/${encodeURIComponent(id)}`);
}

export async function getGarmentTypesAPI(
  includeInactive = true,
  signal?: AbortSignal,
): Promise<GarmentTypeItem[]> {
  const { data } = await axiosInstance.get<
    GarmentTypeItem[] | { body?: GarmentTypeItem[]; data?: GarmentTypeItem[] }
  >("/product/garment-types", {
    params: { includeInactive },
    signal,
  });

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.body)) return data.body;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

export async function createGarmentTypeAPI(
  payload: CreateGarmentTypePayload,
): Promise<GarmentTypeItem> {
  const { data } = await axiosInstance.post<
    GarmentTypeItem | { body: GarmentTypeItem }
  >("/product/garment-types", payload);
  return "body" in data ? data.body : data;
}

export async function sendChatMessageAPI(
  message: string,
  threadId: string | null,
): Promise<ChatApiResponse> {
  const endpoint = threadId
    ? `/chat/${encodeURIComponent(threadId)}`
    : "/chat";

  const { data } = await axiosInstance.post<unknown>(endpoint, { message });
  return unwrapChatApiPayload(data);
}
