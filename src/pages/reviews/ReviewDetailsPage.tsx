import { useEffect } from "react";
import axios from "axios";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Calendar,
  Mail,
  MessageSquareText,
  Package,
  Star,
  User,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { useAlertStore } from "@/lib/alertStore";
import { colorFor, initialsOf, shortId } from "@/pages/users/features/utils";
import { ROUTES } from "@/routes/routePaths";
import { useReview } from "./useReview";

const dateTimeFmt = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function formatDateTime(value?: string): string {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "—" : dateTimeFmt.format(parsed);
}

export function ReviewDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: review, isPending, isError, error, refetch } = useReview(id);
  const notFound = axios.isAxiosError(error) && error.response?.status === 404;

  useEffect(() => {
    if (!isPending && (isError || !review)) {
      useAlertStore.getState().showAlert({
        message: notFound
          ? "This review doesn't exist."
          : "Couldn't load review details.",
        actionLabel: notFound ? undefined : "Try again",
        onAction: notFound ? undefined : () => void refetch(),
      });
    }
  }, [isPending, isError, review, notFound, refetch]);

  if (isPending) {
    return (
      <div aria-busy="true" className="space-y-4">
        <div className="h-5 w-24 animate-pulse rounded bg-gray-100" />
        <div className="h-32 animate-pulse rounded-2xl border border-gray-200 bg-white" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="h-40 animate-pulse rounded-2xl border border-gray-200 bg-white" />
          <div className="h-40 animate-pulse rounded-2xl border border-gray-200 bg-white" />
        </div>
      </div>
    );
  }

  if (isError || !review) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <div className="flex justify-center gap-3">
          <Link
            to={ROUTES.REVIEWS}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Back to reviews
          </Link>
          {!notFound && (
            <button
              type="button"
              onClick={() => void refetch()}
              className="cursor-pointer rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  const userObj =
    review.user && typeof review.user === "object" ? review.user : null;
  const userId =
    typeof review.user === "string" ? review.user : (userObj?._id ?? "");
  const userName = userObj?.username || "Unknown customer";
  const userEmail = userObj?.email || "";

  const orderId =
    typeof review.order === "string"
      ? review.order
      : (review.order?._id ?? review.order?.id ?? "");

  const rating = Number.isFinite(review.rate) ? review.rate : 0;
  const filledStars = Math.max(0, Math.min(5, Math.round(rating)));
  const backTo = review.brand
    ? `${ROUTES.REVIEWS}?brand=${encodeURIComponent(review.brand)}`
    : ROUTES.REVIEWS;

  return (
    <div className="space-y-6">
      <Link
        to={backTo}
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Reviews
      </Link>

      {/* Review Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900">
              Review {shortId(review._id)}
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              <span className="flex items-center gap-0.5" aria-hidden="true">
                {Array.from({ length: 5 }, (_, idx) => (
                  <Star
                    key={idx}
                    size={13}
                    className={
                      idx < filledStars
                        ? "fill-amber-400 text-amber-400"
                        : "text-amber-200"
                    }
                  />
                ))}
              </span>
              <span className="tabular-nums">{rating.toFixed(1)} / 5</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
            <span className="inline-flex items-center gap-1.5">
              <Building2 size={14} aria-hidden="true" className="text-gray-400" />
              {review.brand || "—"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={14} aria-hidden="true" className="text-gray-400" />
              Submitted {formatDateTime(review.createdAt)}
            </span>
            {review.updatedAt && review.updatedAt !== review.createdAt && (
              <span>Updated {formatDateTime(review.updatedAt)}</span>
            )}
          </div>
        </div>

        <span className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 font-mono text-xs text-gray-500">
          {review._id}
        </span>
      </header>

      {/* Comment */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
          <MessageSquareText
            size={16}
            aria-hidden="true"
            className="text-emerald-700"
          />
          <h2>Customer Comment</h2>
        </div>
        <p
          dir="auto"
          className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700"
        >
          {review.comment?.trim() || "No comment provided."}
        </p>
      </section>

      {/* Customer & Order */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">Customer</h2>

          <div className="mt-4 flex items-center gap-3.5">
            <span
              aria-hidden="true"
              className={`flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-bold ${colorFor(userId || review._id)}`}
            >
              {initialsOf(userName)}
            </span>

            <div className="min-w-0 flex-1 space-y-1 text-sm">
              <div className="flex items-center gap-2">
                <User
                  size={14}
                  aria-hidden="true"
                  className="shrink-0 text-gray-400"
                />
                {userId ? (
                  <Link
                    to={`${ROUTES.USERS}/${encodeURIComponent(userId)}`}
                    dir="auto"
                    className="truncate font-semibold text-emerald-800 hover:underline"
                  >
                    {userName}
                  </Link>
                ) : (
                  <span dir="auto" className="truncate font-semibold text-gray-900">
                    {userName}
                  </span>
                )}
              </div>

              {userEmail && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail
                    size={14}
                    aria-hidden="true"
                    className="shrink-0 text-gray-400"
                  />
                  <span className="truncate">{userEmail}</span>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">Order</h2>

          <div className="mt-4">
            {orderId ? (
              <Link
                to={`${ROUTES.ORDERS}/${encodeURIComponent(orderId)}`}
                className="group flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50/60 p-4 transition-colors hover:border-emerald-300 hover:bg-emerald-50/40"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                    <Package size={18} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 group-hover:text-emerald-800">
                      Order {shortId(orderId)}
                    </p>
                    <p className="truncate font-mono text-xs text-gray-500">
                      {orderId}
                    </p>
                  </div>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-800">
                  View order
                  <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </Link>
            ) : (
              <p className="text-sm text-gray-400">No order ID attached.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
