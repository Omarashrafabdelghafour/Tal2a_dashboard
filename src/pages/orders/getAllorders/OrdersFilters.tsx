import { ChevronDown, Search, X } from "lucide-react";
import { ORDER_STATUSES, type OrderStatus } from "../types";

export type OrderFilterValues = {
  search: string;
  brand: string;
  status: OrderStatus | "";
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  assigned_to_driver: "Assigned to driver",
  on_the_way: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const fieldClass =
  "h-10 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20";

type Props = {
  values: OrderFilterValues;
  onChange: (values: OrderFilterValues) => void;
  onClear: () => void;
};

export function OrdersFilters({ values, onChange, onClear }: Props) {
  const hasFilters = !!(values.search || values.brand || values.status);

  return (
    <div className="flex flex-wrap items-center gap-3 p-4">
      <div className="relative w-full sm:w-72">
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="search"
          value={values.search}
          onChange={(e) => onChange({ ...values, search: e.target.value })}
          placeholder="Name, email, phone, driver or address"
          aria-label="Search orders"
          className={`${fieldClass} w-full pl-9 pr-3 [&::-webkit-search-cancel-button]:hidden`}
        />
      </div>

      <input
        type="text"
        value={values.brand}
        onChange={(e) => onChange({ ...values, brand: e.target.value })}
        placeholder="Brand"
        aria-label="Filter by brand"
        className={`${fieldClass} w-40 px-3`}
      />

      <div className="relative">
        <select
          value={values.status}
          onChange={(e) =>
            onChange({ ...values, status: e.target.value as OrderStatus | "" })
          }
          aria-label="Filter by status"
          className={`${fieldClass} appearance-none pl-3 pr-9`}
        >
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <ChevronDown
          size={14}
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
        />
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-gray-600 hover:bg-gray-100"
        >
          <X size={14} aria-hidden="true" /> Clear
        </button>
      )}
    </div>
  );
}
