import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { dashboardKeys } from "../OrdersPieChart/dashboardKeys";
import { getOrdersRevenueAPI } from "./getOrdersRevenueAPI";
import type { OrdersRevenueQuery } from "./types";

export const useOrdersRevenue = (query: OrdersRevenueQuery = {}) =>
  useQuery({
    queryKey: [...dashboardKeys.all, "orders-revenue", query] as const,
    queryFn: ({ signal }) => getOrdersRevenueAPI(query, signal),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
