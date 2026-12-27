type Money = { price: number; currency: string };

export type Order = {
  _id: string;
  user_name: string;
  user_phone: string;
  user_email: string;
  distance_from_store_km: number;
  shipping_cost: number;
  total: Money;
  brand: string;
  status: string;
  address: string;
  payment_method: string;
  is_gift: boolean;
  recipient_name: string | null;
  recipient_phone: string | null;
  gift_video_url: string | null;
  gift_message: string | null;
};

export type OrdersList = { orders: Order[]; total: number };

export type OrdersResponse = {
  statusCode: number;
  message: string;
  body: { orders: Order[]; total: number; totalPages: number; page: number; limit: number };
};

export const ORDER_STATUSES = [
  "pending", "confirmed", "assigned_to_driver",
  "on_the_way", "delivered", "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type OrdersQuery = {
  page: number;
  limit: number;
  status?: OrderStatus;
  brand?: string;
  search?: string;
};