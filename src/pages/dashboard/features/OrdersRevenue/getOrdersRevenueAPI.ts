import axiosInstance from "@/lib/axios";
import type {
  OrdersRevenueData,
  OrdersRevenueQuery,
  OrdersRevenueResponse,
} from "./types";

export async function getOrdersRevenueAPI(
  query: OrdersRevenueQuery = {},
  signal?: AbortSignal,
): Promise<OrdersRevenueData> {
  const params: Record<string, string> = {};

  if (query.date?.trim()) params.date = query.date.trim();
  if (query.startDate?.trim()) params.startDate = query.startDate.trim();
  if (query.endDate?.trim()) params.endDate = query.endDate.trim();
  if (query.brand?.trim()) params.brand = query.brand.trim();

  const { data } = await axiosInstance.get<OrdersRevenueResponse>(
    "/admin-dashboard/orders/revenue",
    {
      params: Object.keys(params).length > 0 ? params : undefined,
      signal,
    },
  );

  return data.body;
}
