import { useState, type FormEvent } from "react";

import { TablePagination } from "@/components/ui/shared/table/TablePagination";
import type { Order } from "../types";
import { useGetAllOrders } from "./useGetAllOrders";
import { OrdersFilters, type OrderFilterValues } from "./OrdersFilters";
import { OrdersTable } from "./OrdersTable";

const limit = 10;
const EMPTY_ORDERS: Order[] = [];
const EMPTY_FILTERS: OrderFilterValues = {
  search: "",
  brand: "",
  status: "",
  date: "",
  startDate: "",
  endDate: "",
};

export function OrdersTableSection() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [filters, setFilters] = useState<OrderFilterValues>(EMPTY_FILTERS);

  const search = filters.search.trim();
  const brand = filters.brand.trim();
  const date = filters.date.trim();
  const startDate = date ? "" : filters.startDate.trim();
  const endDate = date ? "" : filters.endDate.trim();

  const { data, isPending, isError, isFetching, refetch } = useGetAllOrders({
    page,
    limit,
    status: filters.status || undefined,
    date: date || undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    brand: brand || undefined,
    search: search || undefined,
  });

  const hasFilters = !!(
    filters.status ||
    brand ||
    search ||
    date ||
    startDate ||
    endDate
  );

  const handleFiltersChange = (next: OrderFilterValues) => {
    setFilters(next);
    setPage(1);
  };

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFilters((prev) => ({ ...prev, search: searchInput.trim() }));
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setFilters((prev) => ({ ...prev, search: "" }));
    setPage(1);
  };

  const handleClearAll = () => {
    setSearchInput("");
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  return (
    <section className="mt-4 w-full min-w-0 max-w-full rounded-xl border border-gray-200 bg-white">
      <OrdersFilters
        searchInput={searchInput}
        onSearchInputChange={setSearchInput}
        onSearchSubmit={handleSearchSubmit}
        onClearSearch={handleClearSearch}
        values={filters}
        onChange={handleFiltersChange}
        onClear={handleClearAll}
      />

      <OrdersTable
        orders={data?.orders ?? EMPTY_ORDERS}
        pageSize={limit}
        isLoading={isPending}
        isRefreshing={isFetching && !isPending}
        isError={isError}
        hasFilters={hasFilters}
        onRetry={() => void refetch()}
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
