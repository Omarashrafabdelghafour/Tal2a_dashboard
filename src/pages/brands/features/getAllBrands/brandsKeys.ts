import type { BrandsQuery } from "./getAllBrandsAPI";

export const brandsKeys = {
  all: ["brands"] as const,
  list: (query: BrandsQuery) => [...brandsKeys.all, "list", query] as const,
  full: () => [...brandsKeys.all, "full"] as const,
  stats: (brandName: string, limit: number) =>
    [...brandsKeys.all, "stats", brandName, limit] as const,
};