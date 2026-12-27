import { useState } from "react";
import { TablePagination } from "@/components/ui/shared/table/TablePagination";
import type { Driver, DriverStatusValue } from "../types";
import { useGetAllDrivers } from "./useGetAllDrivers";
import { DriversTable } from "./DriversTable";

const EMPTY_DRIVERS: Driver[] = [];

type DriversTableSectionProps = {
  search?: string;
  status?: DriverStatusValue | "";
  fallbackTotal?: number;
  page: number;
  onPageChange: (page: number) => void;
};

export function DriversTableSection({
  search,
  status,
  fallbackTotal,
  page,
  onPageChange,
}: DriversTableSectionProps) {
  const [limit, setLimit] = useState(10);

  const { data, isPending, isError, isFetching, refetch } = useGetAllDrivers({
    page,
    limit,
    search: search || undefined,
    status: status || undefined,
  });

  console.log("drivers data", data);

  const hasActiveFilters = Boolean(search || status);
  const rawTotal = data?.total ?? 0;
  const effectiveTotal =
    !search &&
    fallbackTotal !== undefined &&
    rawTotal <= limit &&
    fallbackTotal > rawTotal
      ? fallbackTotal
      : rawTotal;

  return (
    <section className="w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <DriversTable
        drivers={data?.drivers ?? EMPTY_DRIVERS}
        limit={limit}
        isLoading={isPending}
        isRefreshing={isFetching && !isPending}
        isError={isError}
        hasActiveFilters={hasActiveFilters}
        onRetry={() => void refetch()}
      />

      <TablePagination
        page={page}
        limit={limit}
        total={effectiveTotal}
        onPageChange={onPageChange}
        onLimitChange={(size) => {
          setLimit(size);
          onPageChange(1);
        }}
      />
    </section>
  );
}
