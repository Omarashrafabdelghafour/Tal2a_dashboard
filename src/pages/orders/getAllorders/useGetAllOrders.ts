import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAllOrdersAPI } from "./getAllOrdersAPI";
import type {OrdersQuery} from "../types"
import { ordersKeys } from "./ordersKeys";

export const useGetAllOrders = (query: OrdersQuery) =>
  useQuery({
    queryKey: ordersKeys.list(query),
    queryFn: ({ signal }) => getAllOrdersAPI(query, signal),
    placeholderData: keepPreviousData, // no flicker when changing page
    staleTime: 30_000,
  });