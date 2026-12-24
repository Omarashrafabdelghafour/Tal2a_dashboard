import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAlertStore } from "@/lib/alertStore";
import { ROUTES } from "@/routes/routePaths";
import type { Product } from "./getAllProductsAPI";
import { columns } from "./Columns";

type Props = {
  products: Product[];
  limit: number;
  isLoading: boolean;
  isRefreshing: boolean;
  isError: boolean;
  hasActiveFilter?: boolean;
  onRetry: () => void;
};

export function ProductsTable({
  products,
  limit,
  isLoading,
  isRefreshing,
  isError,
  hasActiveFilter = false,
  onRetry,
}: Props) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && isError && products.length === 0) {
      useAlertStore.getState().showAlert({
        message: "Couldn't load products.",
        actionLabel: "Try again",
        onAction: onRetry,
      });
    }
  }, [isLoading, isError, products.length, onRetry]);

  const emptyMessage = hasActiveFilter
    ? "No products found for this brand."
    : "No products yet.";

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
            Array.from({ length: limit }, (_, i) => (
              <tr key={i} className="border-t border-gray-100">
                {columns.map((col) => (
                  <td key={col.id} className="px-4 py-4">
                    <div className="h-4 w-20 animate-pulse rounded bg-gray-100" />
                  </td>
                ))}
              </tr>
            ))
          ) : products.length === 0 ? (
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
            products.map((product) => (
              <tr
                key={product._id}
                tabIndex={0}
                onClick={() =>
                  navigate(`${ROUTES.PRODUCTS}/${encodeURIComponent(product._id)}`)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigate(
                      `${ROUTES.PRODUCTS}/${encodeURIComponent(product._id)}`,
                    );
                  }
                }}
                className="cursor-pointer border-t border-gray-100 transition-colors hover:bg-gray-50/80 focus-visible:bg-gray-50 focus-visible:outline-none"
              >
                {columns.map((col) => (
                  <td key={col.id} className="px-4 py-3 align-middle">
                    {col.cell(product)}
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
