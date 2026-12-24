import { useEffect } from "react";
import { useAlertStore } from "@/lib/alertStore";
import type { User } from "../types";
import { columns } from "./Columns";

type Props = {
  users: User[]; // undefined while loading, empty array if no users
  limit: number;
  isLoading: boolean;     // first load (no data yet)
  isRefreshing: boolean;  // refetching with the previous rows still on screen
  isError: boolean;
  hasActiveFilters?: boolean;
  onRetry: () => void;
};

export function UsersTable({
  users,
  limit,
  isLoading,
  isRefreshing,
  isError,
  hasActiveFilters = false,
  onRetry,
}: Props) {
  const colCount = columns.length;

  useEffect(() => {
    if (!isLoading && isError && users.length === 0) {
      useAlertStore.getState().showAlert({
        message: "Couldn't load users.",
        actionLabel: "Try again",
        onAction: onRetry,
      });
    }
  }, [isLoading, isError, users.length, onRetry]);

  return (
    <div className="overflow-x-auto">
      <table aria-busy={isLoading || isRefreshing} className="w-full min-w-225 border-collapse text-sm">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col) => (
              <th key={col.id} scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className={`transition-opacity ${isRefreshing ? "opacity-60" : ""}`}>
          {isLoading ? (
            Array.from({ length:  limit }, (_, i) => (
              <tr key={i} className="border-t border-gray-100">
                {columns.map((col) => (
                  <td key={col.id} className="px-4 py-4">
                    <div className="h-4 animate-pulse rounded bg-gray-100" />
                  </td>
                ))}
              </tr>
            ))
          ) : isError && users.length === 0 ? (
            <tr>
              <td colSpan={colCount} className="px-4 py-16 text-center">
                <button
                  type="button"
                  onClick={onRetry}
                  className="cursor-pointer rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Try again
                </button>
              </td>
            </tr>
          )
           : users.length === 0 ? (
            <tr>
              <td colSpan={colCount} className="px-4 py-16 text-center text-sm text-gray-500">
                {hasActiveFilters ? "No users match your search or filters." : "No users yet."}
              </td>
            </tr>
          ) 
          : (
            users.map((user) => (
              <tr key={user._id} className="border-t border-gray-100 hover:bg-gray-50/60">
                {columns.map((col) => (
                  <td key={col.id} className="px-4 py-3 align-middle">
                    {col.cell(user)}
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