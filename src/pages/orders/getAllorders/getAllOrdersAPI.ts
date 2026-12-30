import axiosInstance from "@/lib/axios";
import type { OrdersList, OrdersQuery, OrdersResponse } from "../types";

export const getAllOrdersAPI = async (
  { page, limit, status, date, startDate, endDate, brand, search }: OrdersQuery,
  signal?: AbortSignal
): Promise<OrdersList> => {
  const trimmedDate = date?.trim() || undefined;
  const { data } = await axiosInstance.get<OrdersResponse>("/admin-dashboard/orders", {
    // axios drops undefined params, so empty filters are not sent
    params: {
      page,
      limit,
      status,
      date: trimmedDate,
      startDate: trimmedDate ? undefined : startDate?.trim() || undefined,
      endDate: trimmedDate ? undefined : endDate?.trim() || undefined,
      brand,
      search,
    },
    signal,
  });
  return { orders: data.body.orders, total: data.body.total };
};