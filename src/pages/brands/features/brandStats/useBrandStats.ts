import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getBrandStatsAPI } from "./getBrandStatsAPI";
import { brandsKeys } from "../getAllBrands/brandsKeys";

export const brandStatsKey = (brandName: string, limit: number) =>
  [...brandsKeys.all, "stats", brandName, limit] as const; 
// under ["brands"], so brand mutations refresh it
export const useBrandStats = (brandName: string | undefined, limit = 3) =>
  useQuery({
    queryKey: brandStatsKey(brandName ?? "", limit),
    queryFn: ({ signal }) => getBrandStatsAPI(brandName!, limit, signal),
    enabled: !!brandName,
    staleTime: 30_000, // dashboard numbers: avoid refetching on every remount
    placeholderData: keepPreviousData, // keep showing the old list while a new limit loads

  });
