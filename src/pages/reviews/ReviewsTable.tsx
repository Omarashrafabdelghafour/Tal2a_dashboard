import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Star } from "lucide-react";

import { useAlertStore } from "@/lib/alertStore";
import { shortId } from "@/pages/users/features/utils";
import { ROUTES } from "@/routes/routePaths";
import type { Review } from "./types";

type Props = {
  reviews: Review[];
  brand: string;
  limit: number;
  isLoading: boolean;
  isRefreshing: boolean;
  isError: boolean;
  hasBrands: boolean;
  onRetry: () => void;
};

const dateFmt = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

function formatDate(value?: string): string {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "—" : dateFmt.format(parsed);
}

function getOrderId(order: Review["order"]): string {
  if (typeof order === "string") return order;
  return order?._id ?? order?.id ?? "";
}

function RatingStars({ rate }: { rate: number }) {
  const clamped = Math.max(0, Math.min(5, Math.round(rate)));

  return (
    <div
      className="inline-flex items-center gap-1.5"
      aria-label={`Rated ${rate} out of 5`}
    >
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }, (_, idx) => {
          const filled = idx < clamped;
          return (
            <Star
              key={idx}
              size={14}
              aria-hidden="true"
              className={
                filled
                  ? "fill-amber-400 text-amber-400"
                  : "text-gray-200"
              }
            />
          );
        })}
      </div>
      <span className="text-xs font-semibold tabular-nums text-gray-700">
        {Number.isFinite(rate) ? rate.toFixed(1) : "—"}
      </span>
    </div>
  );
}

const HEADERS = ["Customer", "Rating", "Comment", "Brand", "Order", "Date"];

export function ReviewsTable({
  reviews,
  brand,
  limit,
  isLoading,
  isRefreshing,
  isError,
  hasBrands,
  onRetry,
}: Props) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && isError && reviews.length === 0) {
      useAlertStore.getState().showAlert({
        message: "Couldn't load reviews.",
        actionLabel: "Try again",
        onAction: onRetry,
      });
    }
  }, [isLoading, isError, reviews.length, onRetry]);

  const emptyMessage = !hasBrands
    ? "No brands available yet."
    : brand
      ? `No reviews for ${brand} yet.`
      : "Select a brand to view reviews.";

  return (
    <div className="w-full overflow-x-auto">
      <table
        aria-busy={isLoading || isRefreshing}
        className="w-full min-w-max border-collapse text-sm"
      >
        <thead className="bg-gray-50">
          <tr>
            {HEADERS.map((header) => (
              <th
                key={header}
                scope="col"
                className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium text-gray-500"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody
          className={`transition-opacity ${isRefreshing ? "opacity-60" : ""}`}
        >
          {isLoading ? (
            Array.from({ length: Math.min(limit, 5) }, (_, i) => (
              <tr key={i} className="border-t border-gray-100">
                {HEADERS.map((header) => (
                  <td key={header} className="px-4 py-4">
                    <div className="h-4 w-24 animate-pulse rounded bg-gray-100" />
                  </td>
                ))}
              </tr>
            ))
          ) : reviews.length === 0 ? (
            <tr>
              <td
                colSpan={HEADERS.length}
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
            reviews.map((review) => {
              const userObj =
                review.user && typeof review.user === "object"
                  ? review.user
                  : null;
              const userId =
                typeof review.user === "string"
                  ? review.user
                  : (userObj?._id ?? "");
              const userName = userObj?.username || "Unknown customer";
              const userEmail = userObj?.email || "";
              const orderId = getOrderId(review.order);

              return (
                <tr
                  key={review._id}
                  tabIndex={0}
                  onClick={() =>
                    navigate(
                      `${ROUTES.REVIEWS}/${encodeURIComponent(review._id)}`,
                    )
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(
                        `${ROUTES.REVIEWS}/${encodeURIComponent(review._id)}`,
                      );
                    }
                  }}
                  className="cursor-pointer border-t border-gray-100 transition-colors hover:bg-gray-50/80 focus-visible:bg-gray-50 focus-visible:outline-none"
                >
                  <td className="px-4 py-3.5 align-top">
                    {userId ? (
                      <Link
                        to={`${ROUTES.USERS}/${encodeURIComponent(userId)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="group block"
                      >
                        <p
                          dir="auto"
                          className="whitespace-nowrap font-medium text-gray-900 group-hover:text-emerald-800 group-hover:underline"
                        >
                          {userName}
                        </p>
                        {userEmail && (
                          <p className="whitespace-nowrap text-xs text-gray-500">
                            {userEmail}
                          </p>
                        )}
                      </Link>
                    ) : (
                      <div>
                        <p
                          dir="auto"
                          className="whitespace-nowrap font-medium text-gray-900"
                        >
                          {userName}
                        </p>
                        {userEmail && (
                          <p className="whitespace-nowrap text-xs text-gray-500">
                            {userEmail}
                          </p>
                        )}
                      </div>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 align-top">
                    <RatingStars rate={review.rate} />
                  </td>

                  <td className="max-w-md px-4 py-3.5 align-top">
                    <p
                      dir="auto"
                      className="whitespace-pre-wrap break-words text-gray-700"
                    >
                      {review.comment?.trim() || "—"}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 align-top text-gray-900">
                    {review.brand || brand || "—"}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 align-top">
                    {orderId ? (
                      <Link
                        to={`${ROUTES.ORDERS}/${encodeURIComponent(orderId)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-mono text-xs font-medium text-emerald-800 hover:underline"
                      >
                        {shortId(orderId)}
                      </Link>
                    ) : (
                      <span className="text-gray-300">—</span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 align-top text-gray-600">
                    {formatDate(review.createdAt)}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
