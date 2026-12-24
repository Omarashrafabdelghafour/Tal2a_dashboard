import { useEffect, useState } from "react";
import { useAlertStore } from "@/lib/alertStore";
import { useBrandStats } from "./useBrandStats";
import { BrandStatsCards } from "./BrandStatsCards";

export function BrandStatsSection({ brandName }: { brandName: string }) {
  const [limit, setLimit] = useState(3); // matches the API default
  const { data, isPending, isError, isFetching, refetch } = useBrandStats(brandName, limit);

  useEffect(() => {
    if (!isPending && isError && !data) {
      useAlertStore.getState().showAlert({
        message: "Couldn't load the brand stats.",
        actionLabel: "Try again",
        onAction: () => void refetch(),
      });
    }
  }, [isPending, isError, data, refetch]);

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
      <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center">
        <button
          type="button"
          onClick={() => void refetch()}
          className="cursor-pointer rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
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
