import type { ReviewsQuery } from "./types";

export const reviewsKeys = {
  all: ["reviews"] as const,
  list: (query: ReviewsQuery) => [...reviewsKeys.all, "list", query] as const,
  detail: (id: string) => [...reviewsKeys.all, "detail", id] as const,
};
