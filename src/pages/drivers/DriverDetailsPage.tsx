import { useEffect } from "react";
import axios from "axios";
import {
  ArrowLeft,
  Car,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { useAlertStore } from "@/lib/alertStore";
import { colorFor, initialsOf, shortId } from "@/pages/users/features/utils";
import { ROUTES } from "@/routes/routePaths";
import { DriverStatusBadge } from "./features/DriverStatusBadge";
import { useDriver } from "./features/driverDetails/useDriver";

export function DriverDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: driver, isPending, isError, error, refetch } = useDriver(id);
  const notFound = axios.isAxiosError(error) && error.response?.status === 404;

  useEffect(() => {
    if (!isPending && (isError || !driver)) {
      useAlertStore.getState().showAlert({
        message: notFound
          ? "This driver doesn't exist."
          : "Couldn't load driver details.",
        actionLabel: notFound ? undefined : "Try again",
        onAction: notFound ? undefined : () => void refetch(),
      });
    }
  }, [isPending, isError, driver, notFound, refetch]);

  if (isPending) {
    return (
      <div aria-busy="true" className="space-y-4">
        <div className="h-5 w-24 animate-pulse rounded bg-gray-100" />
        <div className="flex items-center gap-5 rounded-2xl border border-gray-200 bg-white p-6">
          <div className="size-20 animate-pulse rounded-full bg-gray-100" />
          <div className="flex-1 space-y-3">
            <div className="h-7 w-56 animate-pulse rounded bg-gray-100" />
            <div className="h-4 w-80 max-w-full animate-pulse rounded bg-gray-100" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="h-28 animate-pulse rounded-2xl border border-gray-200 bg-white" />
          <div className="h-28 animate-pulse rounded-2xl border border-gray-200 bg-white" />
        </div>
      </div>
    );
  }

  if (isError || !driver) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <div className="flex justify-center gap-3">
          <Link
            to={ROUTES.DRIVERS}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Back to drivers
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

  const coords = driver.location?.coordinates;
  const hasCoords =
    Array.isArray(coords) &&
    coords.length === 2 &&
    Number.isFinite(coords[0]) &&
    Number.isFinite(coords[1]);
  const mapsUrl = hasCoords
    ? `https://www.google.com/maps?q=${coords[1]},${coords[0]}`
    : null;

  return (
    <div className="space-y-6">
      <Link
        to={ROUTES.DRIVERS}
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Drivers
      </Link>

      {/* Profile Header */}
      <header className="flex flex-wrap items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-nowrap sm:gap-5 sm:p-6">
        <span
          aria-hidden="true"
          className={`flex size-20 shrink-0 items-center justify-center rounded-full text-2xl font-bold ${colorFor(driver._id)}`}
        >
          {initialsOf(driver.name)}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="truncate text-2xl font-bold text-gray-900 sm:text-3xl">
              {driver.name}
            </h1>
            <DriverStatusBadge status={driver.status} />
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                driver.blocked
                  ? "bg-red-50 text-red-700"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {driver.blocked ? (
                <ShieldAlert size={12} aria-hidden="true" />
              ) : (
                <ShieldCheck size={12} aria-hidden="true" />
              )}
              {driver.blocked ? "Blocked" : "Active"}
            </span>
          </div>

          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-400">
            <span>{shortId(driver._id)}</span>
            {driver.email && (
              <>
                <span aria-hidden="true">·</span>
                <span>{driver.email}</span>
              </>
            )}
            {driver.phone && (
              <>
                <span aria-hidden="true">·</span>
                <span>{driver.phone}</span>
              </>
            )}
          </p>
        </div>
      </header>

      {/* Driver Details Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">
            Contact & Account
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center gap-2.5 text-gray-600">
              <Mail size={15} aria-hidden="true" className="shrink-0 text-gray-400" />
              <dt className="sr-only">Email</dt>
              <dd className="truncate font-medium text-gray-900">
                {driver.email || "—"}
              </dd>
            </div>
            <div className="flex items-center gap-2.5 text-gray-600">
              <Phone size={15} aria-hidden="true" className="shrink-0 text-gray-400" />
              <dt className="sr-only">Phone</dt>
              <dd className="font-medium text-gray-900">{driver.phone || "—"}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">
            Vehicle & Location
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center gap-2.5 text-gray-600">
              <Car size={15} aria-hidden="true" className="shrink-0 text-gray-400" />
              <dt className="text-gray-400">Vehicle:</dt>
              <dd className="font-semibold text-gray-900">
                {driver.vehicle_number || "—"}
              </dd>
            </div>
            <div className="flex items-center gap-2.5 text-gray-600">
              <MapPin size={15} aria-hidden="true" className="shrink-0 text-gray-400" />
              <dt className="sr-only">Location</dt>
              <dd>
                {mapsUrl ? (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-emerald-700 hover:underline"
                  >
                    <span>
                      {coords![1].toFixed(4)}, {coords![0].toFixed(4)}
                    </span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                ) : (
                  <span className="text-gray-400">No location reported</span>
                )}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
