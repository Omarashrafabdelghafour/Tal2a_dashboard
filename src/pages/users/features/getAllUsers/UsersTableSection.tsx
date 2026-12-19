import { useState } from "react";

import { TablePagination } from "./TablePagination";
import type { User } from "../types";
import { useUsers } from "./useUsers";
import { UsersTable } from "./UsersTable";

const EMPTY_USERS: User[] = []; // stable reference while data is loading

export function UsersTableSection() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const { data, isPending, isError, isFetching, refetch } = useUsers({
    page,
    limit,
  });

  return (
    <section className="rounded-2xl border mt-5 border-gray-200 bg-white">
      <UsersTable
        users={data?.body?.users ?? EMPTY_USERS}
        limit={limit}
        isLoading={isPending}
        isRefreshing={isFetching && !isPending}
        isError={isError}
        onRetry={() => refetch()}
      />

      <TablePagination
        page={page}
        limit={limit}
        total={data?.body?.total ?? 0}
        onPageChange={setPage}
        onLimitChange={(size) => {
          setLimit(size);
          setPage(1);
        }}
      />
    </section>
  );
}
