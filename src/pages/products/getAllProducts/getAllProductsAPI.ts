import axiosInstance from "@/lib/axios";

export type Product = {
  _id: string;
  name: string;
  description: string;
  price: { price: number; currency: string; _id: string };
  brand: string;
  garment_type: string;
  image_urls: string[];
  rating: number;
  sizes: string[];
  owner_email: string;
  quantity: number;
  store_location: string;
};

export type ProductsQuery = { page: number; limit: number };

export type ProductsList = { products: Product[]; total: number };

type ProductsResponse = {
  statusCode: number;
  message: string;
  body: { products: Product[]; totalPages: number | null; total: number };
};

export const getAllProductsAPI = async (
  { page, limit }: ProductsQuery,
  signal?: AbortSignal
): Promise<ProductsList> => {
  const { data } = await axiosInstance.get<ProductsResponse>("/product", {
    params: {
        page: page,
        limit: limit,
      },
    signal,
  });

  const { products, total } = data.body;

  // More rows than the limit means the server ignored pagination, so slice here
  const pageItems =
    products.length > limit ? products.slice((page - 1) * limit, page * limit) : products;

  return { products: pageItems, total: total ?? products.length };
};