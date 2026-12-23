import { useQuery } from "@tanstack/react-query";
import { getAllBrandsAPI } from "./getAllBrandsAPI";
import { brandsKeys } from "./brandsKeys";

export const useGetAllBrands = () =>
  useQuery({
    queryKey: brandsKeys.full(),
    queryFn: ({ signal }) => getAllBrandsAPI(signal),
    staleTime: 30_000,
  });