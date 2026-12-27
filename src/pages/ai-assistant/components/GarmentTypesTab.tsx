import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Plus, RefreshCw, Search } from "lucide-react";

import { CustomButton } from "@/components/ui/shared/CustomBtn";
import { useAlertStore } from "@/lib/alertStore";
import { getGarmentTypesAPI } from "../aiAssistantAPI";
import { AddGarmentTypeModal } from "./AddGarmentTypeModal";

type ActiveFilter = "all" | "active" | "inactive";

export function GarmentTypesTab() {
  const [searchText, setSearchText] = useState("");
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("all");
  const [isAddOpen, setIsAddOpen] = useState(false);

  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ["ai-assistant", "garment-types"],
    queryFn: ({ signal }) => getGarmentTypesAPI(true, signal),
    staleTime: 60_000,
  });

  useEffect(() => {
    if (!isPending && isError) {
      useAlertStore.getState().showAlert({
        message: "Couldn't load garment types.",
        actionLabel: "Try again",
        onAction: () => void refetch(),
      });
    }
  }, [isPending, isError, refetch]);

  const items = data ?? [];
  const availableSizeCategories = Array.from(
    new Set(items.map((item) => item.sizeCategory).filter(Boolean)),
  ).sort((a, b) => a.localeCompare(b));

  const q = searchText.trim().toLowerCase();
  const filteredItems = items.filter((item) => {
    if (activeFilter === "active" && !item.isActive) return false;
    if (activeFilter === "inactive" && item.isActive) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.sizeCategory.toLowerCase().includes(q)
    );
  });

  const activeCount = items.filter((item) => item.isActive).length;
  const inactiveCount = items.length - activeCount;
  const defaultCount = items.filter((item) => item.isDefault).length;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search garment types..."
              aria-label="Search garment types"
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#064E36] focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
            />
          </div>

          <div className="relative">
            <select
              aria-label="Filter garment types by status"
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value as ActiveFilter)}
              className="h-10 cursor-pointer appearance-none rounded-lg border border-gray-200 bg-white pl-3.5 pr-9 text-sm font-medium text-gray-800 focus:border-[#064E36] focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
            >
              <option value="all">All statuses</option>
              <option value="active">Active only</option>
              <option value="inactive">Inactive only</option>
            </select>
            <ChevronDown
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw
              size={14}
              className={isFetching ? "animate-spin" : ""}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>

          <CustomButton
            title="Add Garment Type"
            icon={Plus}
            color="green"
            className="cursor-pointer"
            onClick={() => setIsAddOpen(true)}
          />
        </div>
      </div>

      {/* Summary Counts */}
      {!isPending && !isError && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-xs">
            <p className="text-xs font-medium text-gray-500">Total Types</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-gray-900">
              {items.length}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-xs">
            <p className="text-xs font-medium text-gray-500">Active</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-700">
              {activeCount}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-xs">
            <p className="text-xs font-medium text-gray-500">Inactive</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-red-600">
              {inactiveCount}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-xs">
            <p className="text-xs font-medium text-gray-500">Default</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-gray-700">
              {defaultCount}
            </p>
          </div>
        </div>
      )}

      {/* List / Table */}
      {isPending ? (
        <div
          aria-busy="true"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl border border-gray-200 bg-white"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <button
            type="button"
            onClick={() => void refetch()}
            className="cursor-pointer rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Try again
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
          {q || activeFilter !== "all"
            ? "No garment types match your filter."
            : "No garment types yet."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item._id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs"
            >
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold capitalize text-gray-900">
                  {item.name}
                </h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700">
                    Size: {item.sizeCategory}
                  </span>
                  {item.isDefault && (
                    <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                      Default
                    </span>
                  )}
                </div>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  item.isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${
                    item.isActive ? "bg-emerald-500" : "bg-red-500"
                  }`}
                />
                {item.isActive ? "Active" : "Inactive"}
              </span>
            </article>
          ))}
        </div>
      )}

      <AddGarmentTypeModal
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        availableSizeCategories={availableSizeCategories}
      />
    </div>
  );
}
