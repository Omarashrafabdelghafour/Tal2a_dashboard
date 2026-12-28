import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import {
  ArrowLeft,
  Calendar,
  Car,
  CreditCard,
  ExternalLink,
  Gift,
  Mail,
  MapPin,
  Package,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Truck,
  User,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { useAlertStore } from "@/lib/alertStore";
import { DriverStatusBadge } from "@/pages/drivers/features/DriverStatusBadge";
import { useDriver } from "@/pages/drivers/features/driverDetails/useDriver";
import { driversKeys } from "@/pages/drivers/features/driversKeys";
import { getAllDriversAPI } from "@/pages/drivers/features/getAllDrivers/getAllDriversAPI";
import type { Driver } from "@/pages/drivers/features/types";
import { colorFor, initialsOf, shortId } from "@/pages/users/features/utils";
import { ROUTES } from "@/routes/routePaths";
import { useOrder } from "./orderDetails/useOrder";

const numberFmt = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-50 text-amber-700" },
  confirmed: { label: "Confirmed", className: "bg-sky-50 text-sky-700" },
  assigned_to_driver: {
    label: "Assigned to driver",
    className: "bg-violet-50 text-violet-700",
  },
  on_the_way: { label: "On the way", className: "bg-teal-50 text-teal-700" },
  delivered: {
    label: "Delivered",
    className: "bg-emerald-50 text-emerald-700",
  },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-700" },
};

const humanize = (value: string) => {
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isPending, isError, error, refetch } = useOrder(id);
  const notFound = axios.isAxiosError(error) && error.response?.status === 404;

  const populatedDriver =
    order?.driver && typeof order.driver === "object"
      ? (order.driver as Driver)
      : null;
  const driverRef =
    typeof order?.driver === "string" ? order.driver.trim() : "";
  const isDriverEmail = driverRef.includes("@");
  const driverId = driverRef && !isDriverEmail ? driverRef : undefined;
  const driverEmail = isDriverEmail
    ? driverRef
    : (order?.driver_email ?? undefined);

  const { data: fetchedDriverById, isPending: isDriverByIdLoading } =
    useDriver(driverId);

  const driverSearchQuery = {
    page: 1,
    limit: 10,
    search: driverEmail ?? "",
  };
  const { data: searchedDrivers, isPending: isDriverByEmailLoading } = useQuery({
    queryKey: driversKeys.list(driverSearchQuery),
    queryFn: ({ signal }) => getAllDriversAPI(driverSearchQuery, signal),
    enabled: Boolean(!populatedDriver && !driverId && driverEmail),
  });

  const matchedDriverByEmail =
    searchedDrivers?.drivers?.find(
      (d) => d.email?.toLowerCase() === driverEmail?.toLowerCase(),
    ) ?? searchedDrivers?.drivers?.[0];

  const driver = populatedDriver ?? fetchedDriverById ?? matchedDriverByEmail ?? null;
  const isDriverLoading =
    (Boolean(driverId) && isDriverByIdLoading) ||
    (Boolean(!populatedDriver && !driverId && driverEmail) &&
      isDriverByEmailLoading);

  useEffect(() => {
    if (!isPending && (isError || !order)) {
      useAlertStore.getState().showAlert({
        message: notFound
          ? "This order doesn't exist."
          : "Couldn't load order details.",
        actionLabel: notFound ? undefined : "Try again",
        onAction: notFound ? undefined : () => void refetch(),
      });
    }
  }, [isPending, isError, order, notFound, refetch]);

  if (isPending) {
    return (
      <div aria-busy="true" className="space-y-4">
        <div className="h-5 w-24 animate-pulse rounded bg-gray-100" />
        <div className="h-28 animate-pulse rounded-2xl border border-gray-200 bg-white" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="h-44 animate-pulse rounded-2xl border border-gray-200 bg-white" />
          <div className="h-44 animate-pulse rounded-2xl border border-gray-200 bg-white" />
        </div>
        <div className="h-52 animate-pulse rounded-2xl border border-gray-200 bg-white" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <div className="flex justify-center gap-3">
          <Link
            to={ROUTES.ORDERS}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Back to orders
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

  const statusBadge = STATUS_STYLES[order.status] ?? {
    label: humanize(order.status),
    className: "bg-gray-100 text-gray-600",
  };
  const currency = order.total?.currency ?? "EGP";
  const coords = order.location?.coordinates;
  const hasCoords =
    Array.isArray(coords) &&
    coords.length === 2 &&
    Number.isFinite(coords[0]) &&
    Number.isFinite(coords[1]);
  const mapsUrl = hasCoords
    ? `https://www.google.com/maps?q=${coords[1]},${coords[0]}`
    : null;

  const driverCoords = driver?.location?.coordinates;
  const driverLng = driverCoords?.[0];
  const driverLat = driverCoords?.[1];
  const hasDriverCoords =
    typeof driverLng === "number" &&
    Number.isFinite(driverLng) &&
    typeof driverLat === "number" &&
    Number.isFinite(driverLat);
  const driverMapsUrl = hasDriverCoords
    ? `https://www.google.com/maps?q=${driverLat},${driverLng}`
    : null;

  const formattedDate = order.createdAt
    ? new Date(order.createdAt).toLocaleString()
    : null;

  return (
    <div className="space-y-6">
      <Link
        to={ROUTES.ORDERS}
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Orders
      </Link>

      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Order {shortId(order._id)}
            </h1>
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
            >
              {statusBadge.label}
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-[#064E36]">
              {order.brand}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
            {formattedDate && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={13} aria-hidden="true" />
                {formattedDate}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <CreditCard size={13} aria-hidden="true" />
              {humanize(order.payment_method)}
            </span>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs font-medium text-gray-400">Order Total</p>
          <p className="text-2xl font-bold tabular-nums text-gray-900">
            {currency} {numberFmt.format(order.total?.price ?? 0)}
          </p>
          <p className="text-xs tabular-nums text-gray-500">
            Shipping: {currency} {numberFmt.format(order.shipping_cost ?? 0)} ·{" "}
            {numberFmt.format(order.distance_from_store_km ?? 0)} km
          </p>
        </div>
      </header>

      {/* Customer, Delivery & Driver Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">
            Customer & Delivery
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center gap-2.5 text-gray-700">
              <User
                size={15}
                aria-hidden="true"
                className="shrink-0 text-gray-400"
              />
              <dt className="sr-only">Customer name</dt>
              <dd dir="auto" className="font-medium text-gray-900">
                {order.user_name || "—"}
              </dd>
            </div>
            <div className="flex items-center gap-2.5 text-gray-700">
              <Phone
                size={15}
                aria-hidden="true"
                className="shrink-0 text-gray-400"
              />
              <dt className="sr-only">Phone</dt>
              <dd className="tabular-nums text-gray-900">
                {order.user_phone || "—"}
              </dd>
            </div>
            <div className="flex items-center gap-2.5 text-gray-700">
              <Mail
                size={15}
                aria-hidden="true"
                className="shrink-0 text-gray-400"
              />
              <dt className="sr-only">Email</dt>
              <dd className="truncate text-gray-700">
                {order.user_email || "—"}
              </dd>
            </div>
            <div className="flex items-start gap-2.5 text-gray-700">
              <MapPin
                size={15}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-gray-400"
              />
              <dt className="sr-only">Address</dt>
              <dd className="space-y-1">
                <p dir="auto" className="text-gray-900">
                  {order.address || "—"}
                </p>
                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                  >
                    <span>Open delivery location in Google Maps</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                )}
              </dd>
            </div>
          </dl>
        </section>

        <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Driver Data
            </h2>

            {!order.driver ? (
              <div className="mt-4 flex items-center gap-2.5 text-sm text-gray-400">
                <Truck size={15} aria-hidden="true" className="shrink-0" />
                <span>No driver assigned yet</span>
              </div>
            ) : (driverId || driverEmail) && isDriverLoading ? (
              <div aria-busy="true" className="mt-4 space-y-2.5">
                <div className="h-10 w-52 animate-pulse rounded-lg bg-gray-100" />
                <div className="h-4 w-44 animate-pulse rounded bg-gray-100" />
                <div className="h-4 w-36 animate-pulse rounded bg-gray-100" />
              </div>
            ) : driver ? (
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${colorFor(driver._id)}`}
                  >
                    {initialsOf(driver.name)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-gray-900">
                        {driver.name}
                      </span>
                      <DriverStatusBadge status={driver.status} />
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          driver.blocked
                            ? "bg-red-50 text-red-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {driver.blocked ? (
                          <ShieldAlert size={11} aria-hidden="true" />
                        ) : (
                          <ShieldCheck size={11} aria-hidden="true" />
                        )}
                        {driver.blocked ? "Blocked" : "Active"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">
                      {shortId(driver._id)}
                    </p>
                  </div>
                </div>

                <dl className="space-y-3 pt-1">
                  <div className="flex items-center gap-2.5 text-gray-700">
                    <Phone
                      size={15}
                      aria-hidden="true"
                      className="shrink-0 text-gray-400"
                    />
                    <dt className="sr-only">Driver phone</dt>
                    <dd className="tabular-nums text-gray-900">
                      {driver.phone || order.driver_phone || "—"}
                    </dd>
                  </div>

                  <div className="flex items-center gap-2.5 text-gray-700">
                    <User
                      size={15}
                      aria-hidden="true"
                      className="shrink-0 text-gray-400"
                    />
                    <dt className="sr-only">Driver name</dt>
                    <dd dir="auto" className="font-medium text-gray-900">
                      {driver.name || order.driver_name || "—"}
                    </dd>
                  </div>

                  <div className="flex items-center gap-2.5 text-gray-700">
                    <Mail
                      size={15}
                      aria-hidden="true"
                      className="shrink-0 text-gray-400"
                    />
                    <dt className="sr-only">Driver email</dt>
                    <dd className="truncate text-gray-700">
                      {driver.email || order.driver_email || "—"}
                    </dd>
                  </div>

                  <div className="flex items-center gap-2.5 text-gray-700">
                    <Car
                      size={15}
                      aria-hidden="true"
                      className="shrink-0 text-gray-400"
                    />
                    <dt className="sr-only">Vehicle number</dt>
                    <dd className="font-medium text-gray-900">
                      {driver.vehicle_number || "—"}
                    </dd>
                  </div>

                  {driverMapsUrl && hasDriverCoords && (
                    <div className="flex items-center gap-2.5">
                      <MapPin
                        size={15}
                        aria-hidden="true"
                        className="shrink-0 text-gray-400"
                      />
                      <a
                        href={driverMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                      >
                        <span>
                          Driver location ({driverLat.toFixed(4)},{" "}
                          {driverLng.toFixed(4)})
                        </span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </dl>
              </div>
            ) : (
              <dl className="mt-4 space-y-3 text-sm text-gray-700">
                <div className="flex items-center gap-2.5">
                  <Phone
                    size={15}
                    aria-hidden="true"
                    className="text-gray-400"
                  />
                  <span className="tabular-nums">
                    {order.driver_phone || "—"}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <User size={15} aria-hidden="true" className="text-gray-400" />
                  <span>{order.driver_name || "—"}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail size={15} aria-hidden="true" className="text-gray-400" />
                  <span className="truncate">{driverEmail || "—"}</span>
                </div>
              </dl>
            )}
          </div>

          {order.is_gift && (
            <div className="border-t border-gray-100 pt-4">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                <Gift size={15} aria-hidden="true" className="text-pink-600" />
                Gift Details
              </h3>
              <dl className="mt-2.5 space-y-1.5 text-xs text-gray-600">
                {order.recipient_name && (
                  <div>
                    <span className="font-medium text-gray-800">
                      Recipient:{" "}
                    </span>
                    {order.recipient_name}
                  </div>
                )}
                {order.recipient_phone && (
                  <div>
                    <span className="font-medium text-gray-800">Phone: </span>
                    {order.recipient_phone}
                  </div>
                )}
                {order.gift_message && (
                  <div dir="auto">
                    <span className="font-medium text-gray-800">Message: </span>
                    {order.gift_message}
                  </div>
                )}
                {order.gift_video_url && (
                  <div>
                    <a
                      href={order.gift_video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline"
                    >
                      <span>View gift video</span>
                      <ExternalLink size={11} aria-hidden="true" />
                    </a>
                  </div>
                )}
              </dl>
            </div>
          )}
        </section>
      </div>

      {/* Order Items */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-4">
          <Package size={16} aria-hidden="true" className="text-[#064E36]" />
          <h2 className="text-sm font-semibold text-gray-900">
            Items ({order.items?.length ?? 0})
          </h2>
        </div>

        {!order.items || order.items.length === 0 ? (
          <p className="p-6 text-center text-sm text-gray-500">
            No items in this order.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-max border-collapse text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500">
                    Product
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                    Size
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                    Color
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                    Qty
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                    Unit Price
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-medium text-gray-500">
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, idx) => {
                  const unitPrice = item.unit_price?.price ?? 0;
                  const itemCurrency = item.unit_price?.currency ?? currency;
                  const subtotal = unitPrice * item.quantity;
                  const productId =
                    typeof item.product === "string"
                      ? item.product
                      : (item.product?._id ?? item.product?.id ?? "");
                  const productName =
                    item.product_name ||
                    (item.product && typeof item.product === "object"
                      ? item.product.name
                      : "") ||
                    "—";

                  return (
                    <tr
                      key={`${productId || "item"}-${idx}`}
                      className="border-t border-gray-100"
                    >
                      <td className="px-5 py-3.5 font-medium text-gray-900">
                        {productId ? (
                          <Link
                            dir="auto"
                            to={`${ROUTES.PRODUCTS}/${encodeURIComponent(productId)}`}
                            className="text-emerald-800 hover:underline"
                          >
                            {productName}
                          </Link>
                        ) : (
                          <span dir="auto">{productName}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-gray-700">
                        {item.size ? (
                          <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium">
                            {item.size}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {item.color ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-gray-700">
                            <span
                              aria-hidden="true"
                              className="size-4 rounded-full border border-gray-300"
                              style={{ backgroundColor: item.color }}
                            />
                            {item.color}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-gray-900">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-gray-700">
                        {itemCurrency} {numberFmt.format(unitPrice)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-gray-900">
                        {itemCurrency} {numberFmt.format(subtotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
