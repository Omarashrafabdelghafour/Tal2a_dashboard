export const dashboardKeys = {
  all: ["dashboard"] as const,
  orderCounts: () => [...dashboardKeys.all, "order-counts"] as const,
};