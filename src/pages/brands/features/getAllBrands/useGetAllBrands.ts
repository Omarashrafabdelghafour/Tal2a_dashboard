import { useQuery } from "@tanstack/react-query";
import { getAllBrandsAPI } from "./getAllBrandsAPI";
import type { BrandsQuery } from "../types";
import { brandsKeys } from "./brandsKeys";

export const useGetAllBrands = (query: BrandsQuery = {}) =>
  useQuery({
    queryKey: brandsKeys.full(query.search),
    queryFn: ({ signal }) => getAllBrandsAPI(query, signal),
    staleTime: 30_000,
  });
