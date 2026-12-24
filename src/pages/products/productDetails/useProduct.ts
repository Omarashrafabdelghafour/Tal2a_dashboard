import { useQuery } from "@tanstack/react-query";
import { productsKeys } from "../productsKeys";
import { getProductByIdAPI } from "./productDetailsAPI";

export const useProduct = (productId: string | undefined) =>
  useQuery({
    queryKey: productsKeys.detail(productId ?? ""),
    queryFn: ({ signal }) => getProductByIdAPI(productId!, signal),
    enabled: Boolean(productId),
  });
