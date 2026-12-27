import type { OrderCounts } from "./getOrderCountsAPI";

export type OrderStatusKey = Exclude<keyof OrderCounts, "total">;

export const ORDER_STATUSES: { key: OrderStatusKey; label: string; color: string }[] = [
  { key: "pending",            label: "Pending",            color: "#f59e0b" },
  { key: "confirmed",          label: "Confirmed",          color: "#0ea5e9" },
  { key: "assigned_to_driver", label: "Assigned to driver", color: "#8b5cf6" },
  { key: "on_the_way",         label: "On the way",         color: "#14b8a6" },
  { key: "delivered",          label: "Delivered",          color: "#047857" },
  { key: "cancelled",          label: "Cancelled",          color: "#dc2626" },
];

export type OrderSlice = { name: string; value: number; fill: string };

// Only statuses with at least one order become slices
export const toSlices = (counts: OrderCounts): OrderSlice[] =>
  ORDER_STATUSES.filter((s) => counts[s.key] > 0).map((s) => ({
    name: s.label,
    value: counts[s.key],
    fill: s.color,
  }));