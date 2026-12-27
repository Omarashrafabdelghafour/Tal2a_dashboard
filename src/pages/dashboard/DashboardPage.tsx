import { useEffect } from "react";
import { Package, UserCheck, Users, UserX } from "lucide-react";

import { PageHeader } from "@/components/ui/shared/PageHeader";
import { useAlertStore } from "@/lib/alertStore";
import { useTotalCounts } from "./features/useTotalCounts";
import { OrderStatusCard } from "./features/OrdersPieChart/OrderStatusCard";

export const DashboardPage = () => {
  const { data, isPending, isError, refetch } = useTotalCounts();

  useEffect(() => {
    if (!isPending && (isError || !data)) {
      useAlertStore.getState().showAlert({
        message: "Couldn't load dashboard statistics.",
        actionLabel: "Try again",
        onAction: () => void refetch(),
      });
    }
  }, [isPending, isError, data, refetch]);

  return (
    <main>
      <header className="flex items-center justify-between">
        <PageHeader
          title="Dashboard"
          description="Overview of total users and products on Tal2a."
        />
      </header>

      {isPending ? (
        <section
          aria-busy="true"
          className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2"
        >
          <div className="flex flex-col gap-4">
            <div className="h-32 animate-pulse rounded-xl border border-gray-200 bg-gray-100/80" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-28 animate-pulse rounded-xl border border-gray-200 bg-gray-100/80" />
              <div className="h-28 animate-pulse rounded-xl border border-gray-200 bg-gray-100/80" />
            </div>
          </div>
          <div className="h-64 animate-pulse rounded-xl border border-gray-200 bg-gray-100/80 lg:h-auto" />
        </section>
      ) : isError || !data ? (
        <section className="mt-6 rounded-xl border border-gray-200 bg-white p-8 text-center">
          <button
            type="button"
            onClick={() => void refetch()}
            className="cursor-pointer rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Try again
          </button>
        </section>
      ) : (
        <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Left column: Total Users rectangle + 2 sub-rectangles underneath */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                  Total Users
                </h2>
                <p className="mt-2 text-3xl font-bold text-gray-900 tabular-nums">
                  {data.totalUsers.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  All registered accounts
                </p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Users className="size-6" aria-hidden="true" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div>
                  <h3 className="text-xs font-semibold text-[#6B7280]">
                    Unblocked Users
                  </h3>
                  <p className="mt-1.5 text-2xl font-bold text-emerald-700 tabular-nums">
                    {data.totalUnblockedUsers.toLocaleString()}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Active accounts
                  </p>
                </div>
                <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <UserCheck className="size-5" aria-hidden="true" />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div>
                  <h3 className="text-xs font-semibold text-[#6B7280]">
                    Blocked Users
                  </h3>
                  <p className="mt-1.5 text-2xl font-bold text-red-600 tabular-nums">
                    {data.totalBlockedUsers.toLocaleString()}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Banned accounts
                  </p>
                </div>
                <div className="flex size-10 items-center justify-center rounded-lg bg-red-50 text-red-600">
                  <UserX className="size-5" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Products rectangle beside the Users section */}
          <div className="flex">
            <div className="flex flex-1 flex-col justify-between rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                    Total Products
                  </h2>
                  <p className="mt-3 text-4xl font-bold text-gray-900 tabular-nums">
                    {data.totalProducts.toLocaleString()}
                  </p>
                </div>
                <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Package className="size-6" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-6 text-xs text-muted-foreground">
                Total products listed across Tal2a
              </p>
            </div>
          </div>
        </section>
      )}
      <OrderStatusCard />
    </main>
  );
};
