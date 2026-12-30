import { useQuery } from "@tanstack/react-query";
import { getReviewByIdAPI } from "./getReviewsAPI";
import { reviewsKeys } from "./reviewsKeys";

export const useReview = (id?: string) =>
  useQuery({
    queryKey: reviewsKeys.detail(id ?? ""),
    queryFn: ({ signal }) => getReviewByIdAPI(id!, signal),
    enabled: Boolean(id),
    staleTime: 30_000,
  });
