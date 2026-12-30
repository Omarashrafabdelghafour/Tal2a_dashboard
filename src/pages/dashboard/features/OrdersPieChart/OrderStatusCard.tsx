import { useMemo } from "react";
import { useOrderCounts } from "./useOrderCounts";
import { OrderStatusPieChart } from "./OrderStatusPieChart";
import { toSlices } from "./orderStatusConfig";

export function OrderStatusCard({ className = "mt-4" }: { className?: string }) {
  const { data, isPending, isError, refetch } = useOrderCounts();
  const slices = useMemo(() => (data ? toSlices(data) : []), [data]);

  return (
    <section className={`min-w-0 rounded-2xl border border-gray-200 bg-white p-5 ${className}`}>
      <header className="flex items-baseline justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900">
            Orders by status
          </h3>
          <p className="text-sm text-gray-500">All orders</p>
        </div>
        {data && (
          <p className="text-2xl font-bold tabular-nums text-gray-900">
            {new Intl.NumberFormat("en-US").format(data.total)}
            <span className="ml-1 text-sm font-medium text-gray-400">
              orders
            </span>
          </p>
        )}
      </header>

      {isPending ? (
        <div
          aria-busy="true"
          className="mx-auto mt-6 size-64 animate-pulse rounded-full bg-gray-100"
        />
      ) : isError ? (
        <div role="alert" className="py-12 text-center">
          <p className="text-sm text-gray-900">Couldn't load order counts.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Try again
          </button>
        </div>
      ) : slices.length === 0 ? (
        <p className="py-12 text-center text-sm text-gray-500">
          No orders yet.
        </p>
      ) : (
        <>
          <OrderStatusPieChart data={slices} />

          <ul className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-gray-600">
            {slices.map((s) => (
              <li key={s.name} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: s.fill }}
                />
                {s.name}
                <span className="font-semibold tabular-nums text-gray-900">
                  {s.value}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
