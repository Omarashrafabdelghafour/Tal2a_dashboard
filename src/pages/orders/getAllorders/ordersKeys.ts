import type { OrdersQuery } from "../types";

export const ordersKeys = {
  all: ["orders"] as const,
  list: (query: OrdersQuery) => [...ordersKeys.all, "list", query] as const,
  detail: (orderId: string) =>
    [...ordersKeys.all, "detail", orderId] as const,
};
