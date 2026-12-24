import axiosInstance from "@/lib/axios";
import type { Brand } from "../types";

export type BrandsQuery = {
  search?: string | undefined;
};

export type BrandsList = {
  data: Brand[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
};

type BrandsResponse = {
  statusCode: number;
  message: string;
  body: Brand[];
};

// Full list, no paging. Used by the carousel.
export const getAllBrandsAPI = async (query:BrandsQuery,signal?: AbortSignal): Promise<Brand[]> => {
  const { data } = await axiosInstance.get<BrandsResponse>("https://tal2a-staging.onrender.com/brand", {
      params: {
        search: query.search || undefined,
      },
      signal, // lets react-query cancel stale requests
    },);
  return data.body;
};