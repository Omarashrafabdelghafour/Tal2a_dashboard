import type { Order } from "../types";
import { GiftHoverMenu } from "./GiftHoverMenu";

export type Column = {
  id: string;
  header: string;
  cell: (order: Order) => React.ReactNode;
};

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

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

// "cash_on_delivery" -> "Cash on delivery"
const humanize = (value: string) => {
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// The backend sends these texts when the user has no name or phone
const isMissing = (value: string) => !value || value.startsWith("No ");

export const columns: Column[] = [
  {
    id: "user_name",
    header: "User name",
    cell: (o) => (
      <div className="flex items-center gap-2">
        {isMissing(o.user_name) ? (
          <span className="text-gray-300">—</span>
        ) : (
          <span
            dir="auto"
            className="whitespace-nowrap font-medium text-gray-900"
          >
            {o.user_name}
          </span>
        )}
        {o.is_gift && <GiftHoverMenu gift={o} />}
      </div>
    ),
  },
  {
    id: "user_phone",
    header: "Phone",
    cell: (o) =>
      isMissing(o.user_phone) ? (
        <span className="text-gray-300">—</span>
      ) : (
        <span className="whitespace-nowrap tabular-nums text-gray-900">
          {o.user_phone}
        </span>
      ),
  },
  {
    id: "user_email",
    header: "Email",
    cell: (o) => (
      <span className="whitespace-nowrap text-gray-600">
        {o.user_email || "—"}
      </span>
    ),
  },
  {
    id: "distance",
    header: "Distance from store",
    cell: (o) => (
      <span className="whitespace-nowrap tabular-nums text-gray-900">
        {number.format(o.distance_from_store_km)} km
      </span>
    ),
  },
  {
    id: "shipping_cost",
    header: "Shipping cost",
    cell: (o) => (
      <span className="whitespace-nowrap tabular-nums text-gray-900">
        {o.total.currency} {number.format(o.shipping_cost)}
      </span>
    ),
  },
  {
    id: "price",
    header: "Price",
    cell: (o) => (
      <span className="whitespace-nowrap font-semibold tabular-nums text-gray-900">
        {o.total.currency} {number.format(o.total.price)}
      </span>
    ),
  },
  {
    id: "brand",
    header: "Brand",
    cell: (o) => (
      <span className="whitespace-nowrap text-gray-900">{o.brand}</span>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: (o) => {
      const s = STATUS_STYLES[o.status] ?? {
        label: humanize(o.status),
        className: "bg-gray-100 text-gray-600",
      };
      return (
        <span
          className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${s.className}`}
        >
          {s.label}
        </span>
      );
    },
  },
  {
    id: "address",
    header: "Address",
    cell: (o) => (
      <p
        dir="auto"
        title={o.address}
        className="line-clamp-2 w-64 text-gray-600"
      >
        {o.address || "—"}
      </p>
    ),
  },
  {
    id: "payment_method",
    header: "Payment method",
    cell: (o) => (
      <span className="whitespace-nowrap text-gray-900">
        {humanize(o.payment_method)}
      </span>
    ),
  },
];
