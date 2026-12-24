import axiosInstance from "@/lib/axios";
import type { Product } from "../getAllProducts/getAllProductsAPI";

type ProductDetailsResponse = {
  statusCode: number;
  message: string;
  body: Product | { product: Product };
};

export const getProductByIdAPI = async (
  productId: string,
  signal?: AbortSignal,
): Promise<Product> => {
  const { data } = await axiosInstance.get<ProductDetailsResponse>(
    `/admin-dashboard/products/${encodeURIComponent(productId)}`,
    { signal },
  );

  return "product" in data.body ? data.body.product : data.body;
};
