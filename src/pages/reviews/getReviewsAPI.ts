import axiosInstance from "@/lib/axios";
import type {
  Review,
  ReviewByIdResponse,
  ReviewsList,
  ReviewsQuery,
  ReviewsResponse,
} from "./types";

export async function getBrandReviewsAPI(
  { brand, page, limit }: ReviewsQuery,
  signal?: AbortSignal,
): Promise<ReviewsList> {
  const trimmedBrand = brand.trim();
  if (!trimmedBrand) {
    return { reviews: [], total: 0, page, limit, totalPages: 1 };
  }

  const { data } = await axiosInstance.get<ReviewsResponse>(
    `/review/brand/${encodeURIComponent(trimmedBrand)}`,
    {
      params: { page, limit },
      signal,
    },
  );

  const body = data.body;
  const rawReviews: Review[] = Array.isArray(body)
    ? body
    : Array.isArray(body?.reviews)
      ? body.reviews
      : [];

  const total = Array.isArray(body)
    ? body.length
    : (body?.total ?? rawReviews.length);

  // Slice client-side only if the backend ignores limit and returns extra rows
  const reviews =
    rawReviews.length > limit
      ? rawReviews.slice((page - 1) * limit, page * limit)
      : rawReviews;

  const totalPages = Array.isArray(body)
    ? Math.max(1, Math.ceil(total / limit))
    : (body?.totalPages ?? Math.max(1, Math.ceil(total / limit)));

  return {
    reviews,
    total,
    page: Array.isArray(body) ? page : (body?.page ?? page),
    limit: Array.isArray(body) ? limit : (body?.limit ?? limit),
    totalPages,
  };
}

export async function getReviewByIdAPI(
  id: string,
  signal?: AbortSignal,
): Promise<Review> {
  const { data } = await axiosInstance.get<ReviewByIdResponse>(
    `/review/${encodeURIComponent(id)}`,
    { signal },
  );

  if (data && typeof data === "object" && "body" in data && data.body) {
    return data.body;
  }
  return data as Review;
}
