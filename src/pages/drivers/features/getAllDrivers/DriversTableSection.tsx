import { TablePagination } from "@/components/ui/shared/table/TablePagination";
import type { Driver } from "../types";
import { useGetAllDrivers } from "./useGetAllDrivers";
import { DriversTable } from "./DriversTable";

const limit = 10;
const EMPTY_DRIVERS: Driver[] = [];

type DriversTableSectionProps = {
  page: number;
  onPageChange: (page: number) => void;
};

export function DriversTableSection({
  page,
  onPageChange,
}: DriversTableSectionProps) {
  const { data, isPending, isError, isFetching, refetch } = useGetAllDrivers({
    page,
    limit,
  });

  return (
    <section className="w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <DriversTable
        drivers={data?.drivers ?? EMPTY_DRIVERS}
        limit={limit}
        isLoading={isPending}
        isRefreshing={isFetching && !isPending}
        isError={isError}
        onRetry={() => refetch()}
      />

      <TablePagination
        page={page}
        limit={limit}
        total={data?.total ?? 0}
        onPageChange={onPageChange}
      />
    </section>
  );
}
