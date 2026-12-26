import { useEffect, useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";

import { PageHeader } from "@/components/ui/shared/PageHeader";
import { useAlertStore } from "@/lib/alertStore";
import { AddDriverButton } from "./features/addDriver/addDriverButton";
import { useDriverCounts } from "./features/driverCounts/useDriverCounts";
import { DriversTableSection } from "./features/getAllDrivers/DriversTableSection";
import { DriverStatus, type DriverStatusValue } from "./features/types";

export const DriversPage = () => {
  const [searchInput, setSearchInput] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [status, setStatus] = useState<DriverStatusValue | "">("");
  const [page, setPage] = useState(1);

  const {
    data: counts,
    isPending: isCountsLoading,
    isError: isCountsError,
    refetch: refetchCounts,
  } = useDriverCounts();

  useEffect(() => {
    if (!isCountsLoading && isCountsError) {
      useAlertStore.getState().showAlert({
        message: "Couldn't load driver counts.",
        actionLabel: "Try again",
        onAction: () => void refetchCounts(),
      });
    }
  }, [isCountsLoading, isCountsError, refetchCounts]);

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmittedSearch(searchInput.trim());
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSubmittedSearch("");
    setPage(1);
  };

  const countCards = [
    {
      label: "Total Drivers",
      value: counts?.total ?? 0,
      description: "All registered drivers",
      accent: "text-gray-900",
    },
    {
      label: "Available",
      value: counts?.available ?? 0,
      description: "Ready for orders",
      accent: "text-emerald-700",
    },
    {
      label: "Offline",
      value: counts?.offline ?? 0,
      description: "Not working",
      accent: "text-gray-600",
    },
    {
      label: "Busy",
      value: counts?.busy ?? 0,
      description: "Delivering an order",
      accent: "text-amber-600",
    },
    {
      label: "Suspended",
      value: counts?.suspended ?? 0,
      description: "Temporarily blocked",
      accent: "text-red-600",
    },
  ];

  const fallbackTotal =
    status && counts ? counts[status] : counts?.total;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader
          title="Drivers"
          description="Approve new drivers, watch who is online, and manage documents, cash and payouts."
        />

        <AddDriverButton />
      </div>

      {/* Driver Counts (from /admin-dashboard/drivers/counts) */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {isCountsLoading
          ? Array.from({ length: 5 }, (_, i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-xl border border-gray-200 bg-white"
              />
            ))
          : countCards.map((card) => (
              <div
                key={card.label}
                className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-xs"
              >
                <h3 className="text-xs font-semibold text-[#6B7280]">
                  {card.label}
                </h3>
                <span
                  className={`mt-1 text-2xl font-bold tabular-nums ${card.accent}`}
                >
                  {card.value.toLocaleString()}
                </span>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {card.description}
                </p>
              </div>
            ))}
      </div>

      {/* Search & Status Filter */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-3">
          <form
            role="search"
            onSubmit={handleSearchSubmit}
            className="relative w-full max-w-md"
          >
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name, email, or phone..."
              aria-label="Search drivers"
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-24 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 [&::-webkit-search-cancel-button]:hidden"
            />
            <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClearSearch}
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

          <select
            aria-label="Filter by driver status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as DriverStatusValue | "");
              setPage(1);
            }}
            className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 sm:w-auto"
          >
            <option value="">All statuses</option>
            <option value={DriverStatus.AVAILABLE}>Available</option>
            <option value={DriverStatus.OFFLINE}>Offline</option>
            <option value={DriverStatus.BUSY}>Busy</option>
            <option value={DriverStatus.SUSPENDED}>Suspended</option>
          </select>
        </div>

        <p className="text-xs text-gray-500">
          Hint: Search by driver name, email, or phone number and press Enter.
        </p>
      </div>

      <DriversTableSection
        search={submittedSearch}
        status={status}
        fallbackTotal={fallbackTotal}
        page={page}
        onPageChange={setPage}
      />
    </section>
  );
};
