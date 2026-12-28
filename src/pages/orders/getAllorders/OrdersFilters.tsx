import type { FormEvent } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { useGetAllBrands } from "@/pages/brands/features/getAllBrands/useGetAllBrands";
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
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  onSearchSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onClearSearch: () => void;
  values: OrderFilterValues;
  onChange: (values: OrderFilterValues) => void;
  onClear: () => void;
};

export function OrdersFilters({
  searchInput,
  onSearchInputChange,
  onSearchSubmit,
  onClearSearch,
  values,
  onChange,
  onClear,
}: Props) {
  const { data: brands, isPending: isBrandsLoading } = useGetAllBrands();
  const hasFilters = !!(
    searchInput ||
    values.search ||
    values.brand ||
    values.status
  );

  return (
    <div className="flex flex-wrap items-center gap-3 p-4">
      <form
        role="search"
        onSubmit={onSearchSubmit}
        className="relative w-full sm:w-80"
      >
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="search"
          value={searchInput}
          onChange={(e) => onSearchInputChange(e.target.value)}
          placeholder="Name, email, phone, driver or address"
          aria-label="Search orders"
          className={`${fieldClass} w-full pl-9 pr-24 [&::-webkit-search-cancel-button]:hidden`}
        />
        <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
          {searchInput && (
            <button
              type="button"
              onClick={onClearSearch}
              aria-label="Clear search"
              className="cursor-pointer rounded p-1 text-gray-400 transition-colors hover:text-gray-700"
            >
              <X size={15} />
            </button>
          )}
          <kbd className="pointer-events-none rounded-md border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-sans text-[11px] text-gray-500">
            Enter
          </kbd>
        </div>
      </form>

      <div className="relative min-w-44">
        <select
          value={values.brand}
          disabled={isBrandsLoading}
          onChange={(e) => onChange({ ...values, brand: e.target.value })}
          aria-label="Filter by brand"
          className={`${fieldClass} w-full appearance-none pl-3 pr-9 disabled:bg-gray-50 disabled:text-gray-400`}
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
          size={14}
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
        />
      </div>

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
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-gray-600 hover:bg-gray-100"
        >
          <X size={14} aria-hidden="true" /> Clear
        </button>
      )}
    </div>
  );
}
