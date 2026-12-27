import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAlertStore } from "@/lib/alertStore";
import { ROUTES } from "@/routes/routePaths";
import type { Driver } from "../types";
import { columns } from "./Columns";

type Props = {
  drivers: Driver[];
  limit: number;
  isLoading: boolean;
  isRefreshing: boolean;
  isError: boolean;
  hasActiveFilters?: boolean;
  onRetry: () => void;
};

export function DriversTable({
  drivers,
  limit,
  isLoading,
  isRefreshing,
  isError,
  hasActiveFilters = false,
  onRetry,
}: Props) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && isError && drivers.length === 0) {
      useAlertStore.getState().showAlert({
        message: "Couldn't load drivers.",
        actionLabel: "Try again",
        onAction: onRetry,
      });
    }
  }, [isLoading, isError, drivers.length, onRetry]);

  console.log("drivers" + drivers[0]);
  const emptyMessage = hasActiveFilters
    ? "No drivers match your search or status filter."
    : "No drivers yet.";

  return (
    <div className="w-full overflow-x-auto">
      <table
        aria-busy={isLoading || isRefreshing}
        className="w-full min-w-max border-collapse text-sm"
      >
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col) => (
              <th
                key={col.id}
                scope="col"
                className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium text-gray-500"
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody
          className={`transition-opacity ${isRefreshing ? "opacity-60" : ""}`}
        >
          {isLoading ? (
            Array.from({ length: limit }, (_, i) => (
              <tr key={i} className="border-t border-gray-100">
                {columns.map((col) => (
                  <td key={col.id} className="px-4 py-4">
                    <div className="h-4 w-20 animate-pulse rounded bg-gray-100" />
                  </td>
                ))}
              </tr>
            ))
          ) : drivers.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-16 text-center text-gray-500"
              >
                {!isError && <p>{emptyMessage}</p>}

                {isError && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="cursor-pointer rounded-lg border border-gray-200 px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Try again
                  </button>
                )}
              </td>
            </tr>
          ) : (
            drivers.map((driver) => (
              <tr
                key={driver._id}
                tabIndex={0}
                onClick={() =>
                  navigate(
                    `${ROUTES.DRIVERS}/${encodeURIComponent(driver._id)}`,
                  )
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigate(
                      `${ROUTES.DRIVERS}/${encodeURIComponent(driver._id)}`,
                    );
                  }
                }}
                className="cursor-pointer border-t border-gray-100 transition-colors hover:bg-gray-50/80 focus-visible:bg-gray-50 focus-visible:outline-none"
              >
                {columns.map((col) => (
                  <td key={col.id} className="px-4 py-3 align-middle">
                    {col.cell(driver)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
