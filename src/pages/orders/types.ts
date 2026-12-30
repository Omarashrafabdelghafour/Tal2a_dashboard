import type { Driver } from "@/pages/drivers/features/types";

export type Money = {
  price: number;
  currency: string;
  _id?: string;
};

export type OrderItem = {
  product:
    | string
    | {
        _id?: string;
        id?: string;
        name?: string;
      }
    | null;
  quantity: number;
  unit_price: Money;
  product_name: string;
  color?: string;
  size?: string;
};

export type Order = {
  _id: string;
  user?: string;
  user_name: string;
  user_phone: string;
  user_email: string;
  driver?: string | Driver | null;
  driver_name?: string | null;
  driver_email?: string | null;
  driver_phone?: string | null;
  distance_from_store_km: number;
  shipping_cost: number;
  items?: OrderItem[];
  total: Money;
  brand: string;
  status: string;
  address: string;
  payment_method: string;
  location?: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  is_gift: boolean;
  recipient_name: string | null;
  recipient_phone: string | null;
  gift_video_url: string | null;
  gift_message: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type OrdersList = { orders: Order[]; total: number };

export type OrdersResponse = {
  statusCode: number;
  message: string;
  body: {
    orders: Order[];
    total: number;
    totalPages: number;
    page: number;
    limit: number;
  };
};

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "assigned_to_driver",
  "on_the_way",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type OrdersQuery = {
  page: number;
  limit: number;
  status?: OrderStatus;
  date?: string;
  startDate?: string;
  endDate?: string;
  brand?: string;
  search?: string;
};

export type OrderStreamCounts = {
  total: number;
  pending: number;
  confirmed: number;
  assigned_to_driver: number;
  on_the_way: number;
  delivered: number;
  cancelled: number;
};

export type OrderStreamEvent = {
  orderId: string;
  brand: string;
  status: string;
  eventType: string;
  userEmail: string | null;
  driverEmail: string | null;
  driverName: string | null;
  driverPhone: string | null;
  previousDriverEmail: string | null;
  ts: string;
  counts?: OrderStreamCounts;
};
