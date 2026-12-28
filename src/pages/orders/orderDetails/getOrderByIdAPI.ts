import axiosInstance from "@/lib/axios";
import type { Order } from "../types";

type OrderDetailsResponse = {
  statusCode: number;
  message: string;
  body: Order | { order: Order };
};

export const getOrderByIdAPI = async (
  orderId: string,
  signal?: AbortSignal,
): Promise<Order> => {
  const { data } = await axiosInstance.get<OrderDetailsResponse>(
    `/admin-dashboard/orders/${encodeURIComponent(orderId)}`,
    { signal },
  );

  return "order" in data.body ? data.body.order : data.body;
};
