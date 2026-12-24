import axiosInstance from "@/lib/axios";
import type { Brand } from "../types";

export type BrandsQuery = {
  search?: string;
};

export type BrandsList = {
  data: Brand[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
};

type BrandsResponse = {
  statusCode: number;
  message: string;
  body: Brand | Brand[] | { brands?: Brand[] } | null;
};

// Uses /admin-dashboard/brands/search when a search query is provided, otherwise /brand
export const getAllBrandsAPI = async (
  query: BrandsQuery = {},
  signal?: AbortSignal,
): Promise<Brand[]> => {
  const trimmedSearch = query.search?.trim();
  const endpoint = trimmedSearch ? "/admin-dashboard/brands/search" : "/brand";

  const { data } = await axiosInstance.get<BrandsResponse>(endpoint, {
    params: trimmedSearch ? { search: trimmedSearch } : undefined,
    signal,
  });

  if (!data.body) return [];
  if (Array.isArray(data.body)) return data.body;
  if ("brands" in data.body && Array.isArray(data.body.brands)) {
    return data.body.brands;
  }
  if ("_id" in data.body) {
    return [data.body];
  }
  return [];
};
