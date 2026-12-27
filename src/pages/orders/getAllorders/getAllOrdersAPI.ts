import axiosInstance from "@/lib/axios";
import type { OrdersList, OrdersQuery, OrdersResponse } from "../types";

export const getAllOrdersAPI = async (
  { page, limit, status, brand, search }: OrdersQuery,
  signal?: AbortSignal
): Promise<OrdersList> => {
  const { data } = await axiosInstance.get<OrdersResponse>("/admin-dashboard/orders", {
    // axios drops undefined params, so empty filters are not sent
    params: { page, limit, status, brand, search },
    signal,
  });
  return { orders: data.body.orders, total: data.body.total };
};