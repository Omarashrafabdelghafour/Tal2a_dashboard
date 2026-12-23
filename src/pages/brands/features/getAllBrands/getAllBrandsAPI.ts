import axiosInstance from "@/lib/axios";
import type { Brand } from "../types";

export type BrandsQuery = {
  page: number;
  pageSize: number;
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
export const getAllBrandsAPI = async (signal?: AbortSignal): Promise<Brand[]> => {
  const { data } = await axiosInstance.get<BrandsResponse>("/brand", { signal });
  return data.body;
};