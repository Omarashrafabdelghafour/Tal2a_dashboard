import { useState } from "react";

import { TablePagination } from "@/components/ui/shared/table/TablePagination";
import type { Product } from "./getAllProductsAPI";
import { useGetAllProducts } from "./useGetAllProducts";
import { ProductsTable } from "./ProductsTable";

const limit = 10;
const EMPTY_PRODUCTS: Product[] = [];

export function ProductsTableSection() {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, isFetching, refetch } = useGetAllProducts({
    page,
    limit: limit,
  });

  return (
    // min-w-0 stops the wide table from stretching the page
    <section className="w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <ProductsTable
        products={data?.products ?? EMPTY_PRODUCTS}
        limit={limit}
        isLoading={isPending}
        isRefreshing={isFetching && !isPending}
        isError={isError}
        onRetry={() => refetch()}
      />

      {/* No onPageSizeChange, so the page-size selector is hidden */}
      <TablePagination
        page={page}
        limit={limit}
        total={data?.total ?? 0}
        onPageChange={setPage}
      />
    </section>
  );
}
