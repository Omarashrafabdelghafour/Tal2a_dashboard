import type { ProductsQuery } from "./getAllProducts/getAllProductsAPI";

export const productsKeys = {
  all: ["products"] as const,
  list: (query: ProductsQuery) => [...productsKeys.all, "list", query] as const,
  detail: (productId: string) =>
    [...productsKeys.all, "detail", productId] as const,
};
