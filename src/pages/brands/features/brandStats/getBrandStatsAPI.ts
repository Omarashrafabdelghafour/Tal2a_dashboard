import axiosInstance from "@/lib/axios";

export type TopSellingProduct = {
  product_name: string;
  image_urls: string[];
  quantity_sold: number;
};

export type Revenue = { price: number; currency: string };

export type BrandStats = {
  top_selling_products: TopSellingProduct[];
  total_revenue: Revenue[];
  orders_today: number;
  pending_orders: number;
  products_count: number;
  orders_count: number;
  rating: number;
};

type BrandStatsResponse = {
  statusCode: number;
  message: string;
  body: BrandStats;
};

export const getBrandStatsAPI = async (
  brandName: string,
  limit = 3,
  signal?: AbortSignal
): Promise<BrandStats> => {
  const { data } = await axiosInstance.get<BrandStatsResponse>(
    `/brand/${encodeURIComponent(brandName)}/stats`,
    { params: { limit }, signal }
  );
  return data.body; // unwrap the envelope
};