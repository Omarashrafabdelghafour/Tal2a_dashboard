import axiosInstance from "@/lib/axios";

export type OrderCounts = {
  total: number;
  pending: number;
  confirmed: number;
  assigned_to_driver: number;
  on_the_way: number;
  delivered: number;
  cancelled: number;
};

type OrderCountsResponse = {
  statusCode: number;
  message: string;
  body: OrderCounts;
};

export const getOrderCountsAPI = async (signal?: AbortSignal): Promise<OrderCounts> => {
  const { data } = await axiosInstance.get<OrderCountsResponse>("/admin-dashboard/orders/counts", { signal });
  return data.body;
};