import { useQuery } from "@tanstack/react-query";
import { ordersKeys } from "../getAllorders/ordersKeys";
import { getOrderByIdAPI } from "./getOrderByIdAPI";

export const useOrder = (orderId: string | undefined) =>
  useQuery({
    queryKey: ordersKeys.detail(orderId ?? ""),
    queryFn: ({ signal }) => getOrderByIdAPI(orderId!, signal),
    enabled: Boolean(orderId),
  });
