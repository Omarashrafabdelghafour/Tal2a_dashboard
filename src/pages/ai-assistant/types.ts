export type ChatProductPrice =
  | number
  | {
      price: number;
      currency?: string;
    };

export type ChatProduct = {
  id?: string;
  _id?: string;
  name: string;
  description?: string;
  price?: ChatProductPrice;
  currency?: string;
  brand?: string;
  garment_type?: string;
  gender?: string;
  image_urls?: string[];
  rating?: number;
  sizes?: string[];
  store_location?: string;
  owner_email?: string;
  quantity?: number;
};

export type QuickAskOption = {
  label: string;
  query: string;
};

export type SynonymOption = {
  key: string;
  triggers: string[];
  matchTerms: string[];
};

export type ChatOptionsResponse = {
  synonyms?: SynonymOption[];
  brands?: string[];
  garmentTypes?: string[];
  sizes?: string[];
  genders?: string[];
  quickAsks?: QuickAskOption[];
};

export type LexiconType = "stop_word" | "synonym";

export type LexiconEntry = {
  _id: string;
  type: LexiconType;
  key: string;
  triggers: string[];
  matchTerms: string[];
  words: string[];
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateLexiconPayload = {
  type: LexiconType;
  key: string;
  triggers: string[];
  matchTerms: string[];
  words: string[];
  isActive: boolean;
};

export type UpdateLexiconPayload = {
  triggers: string[];
  matchTerms: string[];
  words: string[];
  isActive: boolean;
};

export type GarmentTypeItem = {
  _id: string;
  name: string;
  sizeCategory: string;
  isActive: boolean;
  isDefault?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateGarmentTypePayload = {
  name: string;
  sizeCategory: string;
  isActive: boolean;
};

export type ChatApiResponse = {
  response?: string;
  products?: ChatProduct[];
  image_urls?: string[];
  threadId?: string;
};

export type ChatMessage = {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  products?: ChatProduct[];
  isError?: boolean;
};

export function getChatProductId(product: ChatProduct): string {
  return product.id ?? product._id ?? product.name;
}

export function formatChatProductPrice(product: ChatProduct): string {
  if (typeof product.price === "number") {
    return `${product.currency ?? "EGP"} ${product.price.toLocaleString("en-US")}`;
  }
  if (product.price && typeof product.price.price === "number") {
    return `${product.price.currency ?? product.currency ?? "EGP"} ${product.price.price.toLocaleString("en-US")}`;
  }
  return "—";
}
