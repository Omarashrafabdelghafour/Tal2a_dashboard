import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { Menu, RefreshCw } from "lucide-react";
import { NavbarSearch } from "./NavbarSearch";

type DashboardNavbarProps = {
  notificationCount?: number;
  onToggleSidebar?: () => void;
  onSearch?: (query: string) => void;
  onNotificationsClick?: () => void;
  onHelpClick?: () => void;
};

export function DashboardNavbar({
  onToggleSidebar,
  onSearch,
}: DashboardNavbarProps) {
  const queryClient = useQueryClient();
  const isFetching = useIsFetching() > 0;

  const handleRefresh = () => {
    void queryClient.invalidateQueries({ type: "active" });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-gray-200 bg-white px-4 sm:px-6">
      <button
        type="button"
        onClick={onToggleSidebar}
        aria-label="Open navigation menu"
        className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 transition-colors hover:bg-gray-50 lg:hidden"
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      <NavbarSearch onSearch={onSearch} />

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={handleRefresh}
          disabled={isFetching}
          title="Refresh current page data"
          aria-label="Refresh current page data"
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={15}
            aria-hidden="true"
            className={isFetching ? "animate-spin text-emerald-700" : ""}
          />
          <span className="hidden sm:inline">
            {isFetching ? "Refreshing…" : "Refresh"}
          </span>
        </button>
      </div>
    </header>
  );
}
