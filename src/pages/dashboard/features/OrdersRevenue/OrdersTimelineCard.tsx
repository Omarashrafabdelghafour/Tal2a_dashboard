import { useMemo, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useGetAllBrands } from "@/pages/brands/features/getAllBrands/useGetAllBrands";
import type {
  OrdersRevenueData,
  OrdersRevenueQuery,
  OrdersTimelinePoint,
} from "./types";

type DateMode = "all" | "range" | "single";
type MetricMode = "ordersCount" | "totalAmount";

type Props = {
  data?: OrdersRevenueData;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  query: OrdersRevenueQuery;
  onQueryChange: (next: OrdersRevenueQuery) => void;
  onRetry: () => void;
};

const shortDateFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

const fullDateFmt = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const numberFmt = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

function formatChartDate(isoDate: string, full = false): string {
  const parts = isoDate.split("-");
  if (parts.length === 3) {
    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    const d = new Date(year, month, day);
    if (!Number.isNaN(d.getTime())) {
      return full ? fullDateFmt.format(d) : shortDateFmt.format(d);
    }
  }
  return isoDate;
}

type CustomTooltipProps = {
  active?: boolean;
  payload?: Array<{ payload: OrdersTimelinePoint }>;
  currency: string;
};

function TimelineTooltip({ active, payload, currency }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  const tal2aShare = point.totalAmount * 0.2;

  return (
    <div className="rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs shadow-lg">
      <p className="font-semibold text-gray-900">
        {formatChartDate(point.date, true)}
      </p>
      <div className="mt-1.5 space-y-1">
        <div className="flex items-center justify-between gap-5">
          <span className="text-gray-500">Orders</span>
          <span className="font-bold tabular-nums text-emerald-700">
            {numberFmt.format(point.ordersCount)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="text-gray-500">Total amount</span>
          <span className="font-semibold tabular-nums text-gray-900">
            {numberFmt.format(point.totalAmount)} {currency}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5 border-t border-gray-100 pt-1">
          <span className="text-gray-500">Tal2a (20%)</span>
          <span className="font-semibold tabular-nums text-emerald-800">
            {numberFmt.format(tal2aShare)} {currency}
          </span>
        </div>
      </div>
    </div>
  );
}

const inputClass =
  "h-9 rounded-lg border border-gray-200 bg-white px-2.5 text-xs text-gray-800 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20";

export function OrdersTimelineCard({
  data,
  isLoading,
  isFetching,
  isError,
  query,
  onQueryChange,
  onRetry,
}: Props) {
  const [dateMode, setDateMode] = useState<DateMode>(() =>
    query.date ? "single" : query.startDate || query.endDate ? "range" : "all",
  );
  const [metric, setMetric] = useState<MetricMode>("ordersCount");

  const { data: brands, isPending: isBrandsLoading } = useGetAllBrands();

  const timeline = useMemo(
    () =>
      [...(data?.timeline ?? [])].sort((a, b) => a.date.localeCompare(b.date)),
    [data?.timeline],
  );

  const totalOrdersInRange = useMemo(
    () => timeline.reduce((sum, item) => sum + item.ordersCount, 0),
    [timeline],
  );

  const currency = data?.currency || "EGP";
  const hasFilters = Boolean(
    query.date || query.startDate || query.endDate || query.brand,
  );

  const handleModeChange = (nextMode: DateMode) => {
    setDateMode(nextMode);
    if (nextMode === "all") {
      onQueryChange({ brand: query.brand });
    } else if (nextMode === "single") {
      onQueryChange({ brand: query.brand, date: query.date ?? "" });
    } else {
      onQueryChange({
        brand: query.brand,
        startDate: query.startDate ?? "",
        endDate: query.endDate ?? "",
      });
    }
  };

  const handleClear = () => {
    setDateMode("all");
    onQueryChange({});
  };

  return (
    <section className="flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900">
            Orders over time
          </h3>
          <p className="text-sm text-gray-500">
            Hover any point on the chart to inspect daily orders and amount
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setMetric("ordersCount")}
              className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors ${
                metric === "ordersCount"
                  ? "bg-white text-emerald-800 shadow-2xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Orders
            </button>
            <button
              type="button"
              onClick={() => setMetric("totalAmount")}
              className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors ${
                metric === "totalAmount"
                  ? "bg-white text-emerald-800 shadow-2xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Amount ({currency})
            </button>
          </div>

          {data && (
            <p className="text-xl font-bold tabular-nums text-gray-900">
              {numberFmt.format(totalOrdersInRange)}
              <span className="ml-1 text-xs font-medium text-gray-400">
                orders
              </span>
            </p>
          )}
        </div>
      </header>

      {/* Optional filters matching GET /admin-dashboard/orders/revenue */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5 text-xs">
          {(
            [
              { id: "all", label: "All time" },
              { id: "range", label: "Date range" },
              { id: "single", label: "Single day" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleModeChange(item.id)}
              className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors ${
                dateMode === item.id
                  ? "bg-white text-gray-900 shadow-2xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {dateMode === "single" && (
          <input
            type="date"
            aria-label="Filter by specific date"
            value={query.date ?? ""}
            onChange={(e) =>
              onQueryChange({
                brand: query.brand,
                date: e.target.value || undefined,
              })
            }
            className={inputClass}
          />
        )}

        {dateMode === "range" && (
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="date"
              aria-label="Start date"
              value={query.startDate ?? ""}
              max={query.endDate || undefined}
              onChange={(e) =>
                onQueryChange({
                  brand: query.brand,
                  startDate: e.target.value || undefined,
                  endDate: query.endDate,
                })
              }
              className={inputClass}
            />
            <span className="text-xs text-gray-400">to</span>
            <input
              type="date"
              aria-label="End date"
              value={query.endDate ?? ""}
              min={query.startDate || undefined}
              onChange={(e) =>
                onQueryChange({
                  brand: query.brand,
                  startDate: query.startDate,
                  endDate: e.target.value || undefined,
                })
              }
              className={inputClass}
            />
          </div>
        )}

        <div className="relative min-w-36">
          <select
            aria-label="Filter timeline by brand"
            value={query.brand ?? ""}
            disabled={isBrandsLoading}
            onChange={(e) =>
              onQueryChange({
                ...query,
                brand: e.target.value || undefined,
              })
            }
            className={`${inputClass} w-full appearance-none pr-8 disabled:bg-gray-50 disabled:text-gray-400`}
          >
            <option value="">
              {isBrandsLoading ? "Loading brands…" : "All brands"}
            </option>
            {(brands ?? []).map((b) => (
              <option key={b._id} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>
          <ChevronDown
            size={13}
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500"
          />
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-gray-600 hover:bg-gray-100"
          >
            <X size={13} aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      {/* Chart area */}
      <div
        className={`mt-4 flex-1 transition-opacity ${
          isFetching && !isLoading ? "opacity-60" : ""
        }`}
      >
        {isLoading ? (
          <div
            aria-busy="true"
            className="h-72 w-full animate-pulse rounded-xl bg-gray-100"
          />
        ) : isError && !data ? (
          <div role="alert" className="py-16 text-center">
            <p className="text-sm text-gray-900">
              Couldn&apos;t load orders timeline.
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 cursor-pointer rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Try again
            </button>
          </div>
        ) : timeline.length === 0 ? (
          <div className="flex h-72 items-center justify-center rounded-xl border border-dashed border-gray-200 text-sm text-gray-500">
            No orders found for the selected filters.
          </div>
        ) : (
          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={timeline}
                margin={{ top: 12, right: 16, left: 0, bottom: 4 }}
              >
                <defs>
                  <linearGradient
                    id="tal2aOrdersFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#047857" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#047857" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value: string) => formatChartDate(value)}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={{ stroke: "#e2e8f0" }}
                  tickLine={false}
                  minTickGap={20}
                />
                <YAxis
                  allowDecimals={metric === "totalAmount"}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  width={metric === "totalAmount" ? 60 : 36}
                  tickFormatter={(val: number) => numberFmt.format(val)}
                />
                <Tooltip
                  cursor={{
                    stroke: "#047857",
                    strokeWidth: 1.5,
                    strokeDasharray: "4 4",
                  }}
                  content={<TimelineTooltip currency={currency} />}
                />
                <Area
                  type="monotone"
                  dataKey={metric}
                  stroke="#047857"
                  strokeWidth={2.5}
                  fill="url(#tal2aOrdersFill)"
                  dot={{
                    r: 4,
                    fill: "#047857",
                    stroke: "#ffffff",
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 6,
                    fill: "#047857",
                    stroke: "#ffffff",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}
