import { useState } from "react";

import { TablePagination } from "@/components/ui/shared/table/TablePagination";
import { useDebouncedValue } from "./useDebouncedValue";
import type { Order } from "../types";
import { useGetAllOrders } from "./useGetAllOrders";
import { OrdersFilters, type OrderFilterValues } from "./OrdersFilters";
import { OrdersTable } from "./OrdersTable";

const limit = 10;
const EMPTY_ORDERS: Order[] = [];
const EMPTY_FILTERS: OrderFilterValues = { search: "", brand: "", status: "" };

export function OrdersTableSection() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<OrderFilterValues>(EMPTY_FILTERS);

  // Typing updates the inputs at once; the API only sees the value after a short pause
  const search = useDebouncedValue(filters.search.trim());
  const brand = useDebouncedValue(filters.brand.trim());

  const { data, isPending, isError, isFetching, refetch } = useGetAllOrders({
    page,
    limit: limit,
    status: filters.status || undefined,
    brand: brand || undefined,
    search: search || undefined,
  });

  const hasFilters = !!(filters.status || brand || search);

  const handleFiltersChange = (next: OrderFilterValues) => {
    setFilters(next);
    setPage(1); // a new filter starts from the first page
  };

  return (
    <section className="w-full min-w-0 max-w-full rounded-xl mt-4 border border-gray-200 bg-white">
      <OrdersFilters
        values={filters}
        onChange={handleFiltersChange}
        onClear={() => handleFiltersChange(EMPTY_FILTERS)}
      />

      <OrdersTable
        orders={data?.orders ?? EMPTY_ORDERS}
        pageSize={limit}
        isLoading={isPending}
        isRefreshing={isFetching && !isPending}
        isError={isError}
        hasFilters={hasFilters}
        onRetry={() => refetch()}
      />

      <TablePagination
        page={page}
        limit={limit}
        total={data?.total ?? 0}
        onPageChange={setPage}
      />
    </section>
  );
}
