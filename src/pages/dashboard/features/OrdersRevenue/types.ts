export type OrdersRevenueQuery = {
  date?: string;
  startDate?: string;
  endDate?: string;
  brand?: string;
};

export type Tal2aRevenueSummary = {
  itemsTotal: number;
  shippingTotal: number;
  itemsCommission: number;
  shippingCommission: number;
  totalCommission: number;
};

export type OrdersTimelinePoint = {
  ordersCount: number;
  date: string;
  totalAmount: number;
};

export type OrdersRevenueData = {
  currency: string;
  tal2aRevenue: Tal2aRevenueSummary;
  timeline: OrdersTimelinePoint[];
};

export type OrdersRevenueResponse = {
  statusCode: number;
  message: string;
  body: OrdersRevenueData;
};
