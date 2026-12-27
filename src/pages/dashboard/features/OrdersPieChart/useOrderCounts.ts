import { useQuery } from "@tanstack/react-query";
import { getOrderCountsAPI } from "./getOrderCountsAPI";
import { dashboardKeys } from "./dashboardKeys";

export const useOrderCounts = () =>
  useQuery({
    queryKey: dashboardKeys.orderCounts(),
    queryFn: ({ signal }) => getOrderCountsAPI(signal),
    staleTime: 30_000,
  });