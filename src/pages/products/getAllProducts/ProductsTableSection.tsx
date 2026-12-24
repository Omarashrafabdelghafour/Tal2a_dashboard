import { TablePagination } from "@/components/ui/shared/table/TablePagination";
import type { Product } from "./getAllProductsAPI";
import { useGetAllProducts } from "./useGetAllProducts";
import { ProductsTable } from "./ProductsTable";

const limit = 10;
const EMPTY_PRODUCTS: Product[] = [];

type ProductsTableSectionProps = {
  brand?: string;
  page: number;
  onPageChange: (page: number) => void;
};

export function ProductsTableSection({
  brand,
  page,
  onPageChange,
}: ProductsTableSectionProps) {
  const { data, isPending, isError, isFetching, refetch } = useGetAllProducts({
    page,
    limit,
    brand: brand || undefined,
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
        hasActiveFilter={Boolean(brand)}
        onRetry={() => refetch()}
      />

      {/* No onPageSizeChange, so the page-size selector is hidden */}
      <TablePagination
        page={page}
        limit={limit}
        total={data?.total ?? 0}
        onPageChange={onPageChange}
      />
    </section>
  );
}
