import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAlertStore } from "@/lib/alertStore";
import { ROUTES } from "@/routes/routePaths";
import type { Order } from "../types";
import { columns } from "./Columns";

type Props = {
  orders: Order[];
  pageSize: number;
  isLoading: boolean;
  isRefreshing: boolean;
  isError: boolean;
  hasFilters?: boolean;
  onRetry: () => void;
};

export function OrdersTable({
  orders,
  pageSize,
  isLoading,
  isRefreshing,
  isError,
  hasFilters = false,
  onRetry,
}: Props) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && isError && orders.length === 0) {
      useAlertStore.getState().showAlert({
        message: "Couldn't load orders.",
        actionLabel: "Try again",
        onAction: onRetry,
      });
    }
  }, [isLoading, isError, orders.length, onRetry]);

  return (
    // Only this box scrolls sideways, not the page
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
            Array.from({ length: pageSize }, (_, i) => (
              <tr key={i} className="border-t border-gray-100">
                {columns.map((col) => (
                  <td key={col.id} className="px-4 py-4">
                    <div className="h-4 w-20 animate-pulse rounded bg-gray-100" />
                  </td>
                ))}
              </tr>
            ))
          ) : orders.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-16 text-center text-gray-500"
              >
                {!isError && (
                  <p>
                    {hasFilters
                      ? "No orders match your filters."
                      : "No orders yet."}
                  </p>
                )}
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
            orders.map((order) => (
              <tr
                key={order._id}
                tabIndex={0}
                onClick={() =>
                  navigate(`${ROUTES.ORDERS}/${encodeURIComponent(order._id)}`)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigate(
                      `${ROUTES.ORDERS}/${encodeURIComponent(order._id)}`,
                    );
                  }
                }}
                className="cursor-pointer border-t border-gray-100 transition-colors hover:bg-gray-50/80 focus-visible:bg-gray-50 focus-visible:outline-none"
              >
                {columns.map((col) => (
                  <td key={col.id} className="px-4 py-3 align-middle">
                    {col.cell(order)}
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
