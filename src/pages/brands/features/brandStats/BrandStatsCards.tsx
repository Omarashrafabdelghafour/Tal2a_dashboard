import { Boxes, Clock,ChevronDown, Package, ShoppingBag, Star, Wallet } from "lucide-react";
import type { BrandStats } from "./getBrandStatsAPI";
import { StatCard } from "./StatCard";
import { ProductThumb } from "./ProductThumb";

const number = new Intl.NumberFormat("en-US");

const formatMoney = ({ price, currency }: { price: number; currency: string }) =>
  `${currency} ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(price)}`;

const LIMIT_OPTIONS = [1 ,3, 5, 10] as const;

type Props = {
  stats: BrandStats;
  limit: number;
  onLimitChange: (limit: number) => void;
  isUpdating?: boolean; // true while a new limit is loading
};

export function BrandStatsCards({ stats, limit, onLimitChange, isUpdating = false }: Props) {
  // The API returns revenue as an array (one entry per currency)
 const revenue = stats.total_revenue?.length
  ? stats.total_revenue.map(formatMoney).join(" + ")
  : "—";

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total revenue" value={revenue} icon={Wallet} />
        <StatCard label="Orders today" value={number.format(stats.orders_today)} icon={ShoppingBag} />
        <StatCard
          label="Pending orders"
          value={number.format(stats.pending_orders)}
          icon={Clock}
          tone={stats.pending_orders > 0 ? "warning" : "default"}
        />
        <StatCard label="Total orders" value={number.format(stats.orders_count)} icon={Package} />
        <StatCard label="Products" value={number.format(stats.products_count)} icon={Boxes} />
        <StatCard
          label="Rating"
          value={
            <span className="inline-flex items-baseline gap-1.5">
              {stats.rating.toFixed(1)}
              <span className="text-base font-medium text-gray-400">/ 5</span>
            </span>
          }
          icon={Star}
        />
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-gray-900">Top-selling products</h3>

          <div className="relative">
            <select
              aria-label="Number of top-selling products to show"
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="h-9 appearance-none rounded-lg border border-gray-200 bg-white pl-3 pr-8 text-sm text-gray-900 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20"
            >
              {LIMIT_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  Top {n}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500"
            />
          </div>
        </div>

        {stats.top_selling_products.length === 0 ? (
          <p className="mt-3 text-sm text-gray-500">No sales yet.</p>
        ) : (
          <ol
            aria-busy={isUpdating}
            className={`mt-3 divide-y divide-gray-100 transition-opacity ${isUpdating ? "opacity-60" : ""}`}
          >
            {stats.top_selling_products.map((product, i) => (
              <li key={`${product.product_name}-${i}`} className="flex items-center gap-3 py-3">
                <span className="w-5 text-sm tabular-nums text-gray-400">{i + 1}</span>
                <ProductThumb src={product.image_urls[0]} />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-gray-900">
                  {product.product_name}
                </span>
                <span className="text-sm tabular-nums text-gray-600">
                  {number.format(product.quantity_sold)} sold
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}