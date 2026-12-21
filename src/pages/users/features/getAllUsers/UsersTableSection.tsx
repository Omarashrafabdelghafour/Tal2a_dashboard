import { useState } from "react";

import { TablePagination } from "../../../../components/ui/shared/table/TablePagination";
import type { User } from "../types";
import { useUsers } from "./useUsers";
import { UsersTable } from "./UsersTable";

const EMPTY_USERS: User[] = []; // stable reference while data is loading

type UsersTableSectionProps = {
  search?: string;
  role?: string;
  blocked?: boolean;
  page: number;
  onPageChange: (page: number) => void;
};

export function UsersTableSection({
  search,
  role,
  blocked,
  page,
  onPageChange,
}: UsersTableSectionProps) {
  const [limit, setLimit] = useState(10);

  const { data, isPending, isError, isFetching, refetch } = useUsers({
    page,
    limit,
    search: search || undefined,
    role: role || undefined,
    blocked,
  });

  const hasActiveFilters = Boolean(search || role || blocked !== undefined);

  return (
    <section className="rounded-2xl border mt-5 border-gray-200 bg-white">
      <UsersTable
        users={data?.body?.users ?? EMPTY_USERS}
        limit={limit}
        isLoading={isPending}
        isRefreshing={isFetching && !isPending}
        isError={isError}
        hasActiveFilters={hasActiveFilters}
        onRetry={() => refetch()}
      />

      <TablePagination
        page={page}
        limit={limit}
        total={data?.body?.total ?? 0}
        onPageChange={onPageChange}
        onLimitChange={(size) => {
          setLimit(size);
          onPageChange(1);
        }}
      />
    </section>
  );
}
