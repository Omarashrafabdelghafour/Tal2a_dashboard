import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getBrandReviewsAPI } from "./getReviewsAPI";
import { reviewsKeys } from "./reviewsKeys";
import type { ReviewsQuery } from "./types";

export const useGetBrandReviews = (query: ReviewsQuery) =>
  useQuery({
    queryKey: reviewsKeys.list(query),
    queryFn: ({ signal }) => getBrandReviewsAPI(query, signal),
    enabled: Boolean(query.brand.trim()),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
