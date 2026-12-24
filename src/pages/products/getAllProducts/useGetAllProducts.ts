import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAllProductsAPI, type ProductsQuery } from "./getAllProductsAPI";
import { productsKeys } from "../productsKeys";

export const useGetAllProducts = (query: ProductsQuery) =>
  useQuery({
    queryKey: productsKeys.list(query),
    queryFn: ({ signal }) => getAllProductsAPI(query, signal),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });