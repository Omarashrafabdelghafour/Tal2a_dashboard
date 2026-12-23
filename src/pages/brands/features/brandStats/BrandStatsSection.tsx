import { useState } from "react";
import { useBrandStats } from "./useBrandStats";
import { BrandStatsCards } from "./BrandStatsCards";

export function BrandStatsSection({ brandName }: { brandName: string }) {
  const [limit, setLimit] = useState(3); // matches the API default
  const { data, isPending, isError, isFetching, refetch } = useBrandStats(brandName, limit);

  if (isPending) {
    return (
      <div aria-busy="true" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl border border-gray-200 bg-gray-50" />
        ))}
      </div>
    );
  }

  if (isError && !data) {
    return (
      <div role="alert" className="rounded-2xl border border-gray-200 bg-white p-6 text-center">
        <p className="text-sm text-gray-900">Couldn't load the brand stats.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-3 rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <BrandStatsCards
      stats={data}
      limit={limit}
      onLimitChange={setLimit}
      isUpdating={isFetching}
    />
  );
}