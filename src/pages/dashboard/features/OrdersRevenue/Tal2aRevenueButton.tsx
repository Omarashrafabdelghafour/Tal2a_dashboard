import { useEffect, useRef, useState } from "react";
import { ChevronDown, Wallet } from "lucide-react";
import type { OrdersRevenueData } from "./types";

type Props = {
  data?: OrdersRevenueData;
  isLoading: boolean;
  isFetching: boolean;
  filterLabel?: string;
};

const moneyFmt = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function Tal2aRevenueButton({
  data,
  isLoading,
  isFetching,
  filterLabel,
}: Props) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const currency = data?.currency || "EGP";
  const revenue = data?.tal2aRevenue;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        title="Tal2a total revenue (20% of items price + 20% of shipping)"
        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-emerald-700 px-3.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/40"
      >
        <Wallet size={16} aria-hidden="true" className="shrink-0" />
        <span className="text-xs font-medium text-emerald-100">
          Tal2a 20%:
        </span>
        {isLoading && !revenue ? (
          <span className="h-4 w-16 animate-pulse rounded bg-emerald-600" />
        ) : (
          <span className="tabular-nums">
            {moneyFmt.format(revenue?.totalCommission ?? 0)} {currency}
          </span>
        )}
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`shrink-0 text-emerald-100 transition-transform ${
            open ? "rotate-180" : ""
          } ${isFetching ? "opacity-60" : ""}`}
        />
      </button>

      {open && revenue && (
        <div
          role="dialog"
          aria-label="Tal2a revenue breakdown"
          className="absolute right-0 top-12 z-30 w-80 rounded-2xl border border-gray-200 bg-white p-4 shadow-xl"
        >
          <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Tal2a Commission (20%)
              </h3>
              <p className="text-[11px] text-gray-500">
                {filterLabel || "All orders combined"}
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
              20% split
            </span>
          </div>

          <dl className="mt-3 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-gray-500">
                Items total ({moneyFmt.format(revenue.itemsTotal)} {currency})
              </dt>
              <dd className="font-semibold tabular-nums text-gray-900">
                {moneyFmt.format(revenue.itemsCommission)} {currency}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-3">
              <dt className="text-gray-500">
                Shipping total ({moneyFmt.format(revenue.shippingTotal)}{" "}
                {currency})
              </dt>
              <dd className="font-semibold tabular-nums text-gray-900">
                {moneyFmt.format(revenue.shippingCommission)} {currency}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-2.5 text-sm">
              <dt className="font-semibold text-gray-900">Total Tal2a Amount</dt>
              <dd className="font-bold tabular-nums text-emerald-700">
                {moneyFmt.format(revenue.totalCommission)} {currency}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}
