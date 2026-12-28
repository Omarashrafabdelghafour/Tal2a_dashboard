import { PageHeader } from "@/components/ui/shared/PageHeader";
import { OrdersTableSection } from "./getAllorders/OrdersTableSection";
import { useOrderStreamStore } from "./stream/orderStreamStore";

export const OrdersPage = () => {
  const latestCounts = useOrderStreamStore((s) => s.latestCounts);

  const countCards = latestCounts
    ? [
        { label: "Total", value: latestCounts.total, accent: "text-gray-900" },
        { label: "Pending", value: latestCounts.pending, accent: "text-amber-700" },
        { label: "Confirmed", value: latestCounts.confirmed, accent: "text-sky-700" },
        {
          label: "Assigned",
          value: latestCounts.assigned_to_driver,
          accent: "text-violet-700",
        },
        {
          label: "On the way",
          value: latestCounts.on_the_way,
          accent: "text-teal-700",
        },
        {
          label: "Delivered",
          value: latestCounts.delivered,
          accent: "text-emerald-700",
        },
        {
          label: "Cancelled",
          value: latestCounts.cancelled,
          accent: "text-red-600",
        },
      ]
    : null;

  return (
    <section className="space-y-4">
      <PageHeader
        title="Orders"
        description="Every order from checkout to doorstep. Step in when something is late, wrong or returned."
      />

      {countCards && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {countCards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs"
            >
              <p className="text-[11px] font-semibold text-gray-500">
                {card.label}
              </p>
              <p
                className={`mt-1 text-xl font-bold tabular-nums ${card.accent}`}
              >
                {card.value}
              </p>
            </div>
          ))}
        </div>
      )}

      <OrdersTableSection />
    </section>
  );
};
