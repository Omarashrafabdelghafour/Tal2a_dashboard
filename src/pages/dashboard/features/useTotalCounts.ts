import { useQuery } from "@tanstack/react-query";
import { getTotalCountsAPI } from "./totalCountsAPI";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  totalCounts: () => [...dashboardKeys.all, "total-counts"] as const,
};

export const useTotalCounts = () =>
  useQuery({
    queryKey: dashboardKeys.totalCounts(),
    queryFn: ({ signal }) => getTotalCountsAPI(signal),
  });
