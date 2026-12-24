import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  page: number;                              // current page, starting at 1
  limit: number;
  total: number;                             // total rows on the server
  onPageChange: (page: number) => void;
  onLimitChange?: (size: number) => void; // omit to hide the selector
  limitOptions?: number[];
  disabled?: boolean;                        // e.g. while a request is running
};

const fmt = new Intl.NumberFormat("en-US");

// 1 2 3 … 1,246  |  1 … 4 5 6 … 1,246  |  1 … 1,244 1,245 1,246
type PageItem = number | "ellipsis";

function getPageItems(current: number, count: number): PageItem[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);

  // The window of pages around the current one (first 3 / last 3 near the edges)
  let start = current - 1;
  let end = current + 1;
  if (current <= 3) [start, end] = [1, 3];
  else if (current >= count - 2) [start, end] = [count - 2, count];

  const pages = new Set([1, count]);
  for (let p = start; p <= end; p++) pages.add(p);
  const sorted = [...pages].sort((a, b) => a - b);

  const items: PageItem[] = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined) {
      if (p - prev === 2) items.push(prev + 1); // one hidden page: show it instead of "…"
      else if (p - prev > 2) items.push("ellipsis");
    }
    items.push(p);
  });
  return items;
}

const baseBtn =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 disabled:cursor-not-allowed disabled:opacity-50";

export function TablePagination({
  page,
  limit,
  total,
  onPageChange,
  onLimitChange,
   limitOptions = [10, 25, 50, 100],
  disabled = false,
}: Props) {
  const pageCount = Math.max(1, Math.ceil(total /  limit));
  const current = Math.min(Math.max(page, 1), pageCount); // never out of range
  const from = total === 0 ? 0 : (current - 1) *  limit + 1;
  const to = Math.min(current *  limit, total);

  const go = (p: number) => {
    if (!disabled && p >= 1 && p <= pageCount && p !== current) onPageChange(p);
  };

  return (
    <div className="flex flex-col gap-3 border-t border-gray-200 px-4 py-3 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <p aria-live="polite">
          {total === 0
            ? "No results"
            : `Showing ${fmt.format(from)}–${fmt.format(to)} of ${fmt.format(total)}`}
        </p>

        {onLimitChange && (
          <div className="relative">
            <select
              aria-label="Rows per page"
              value={ limit}
              disabled={disabled}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="h-9 appearance-none rounded-lg border border-gray-200 bg-white pl-3 pr-8 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-800/30 disabled:opacity-50"
            >
              { limitOptions.map((n) => (
                <option key={n} value={n}>
                  {n} per page
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
            />
          </div>
        )}
      </div>

      <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          aria-label="Previous page"
          disabled={disabled || current <= 1}
          onClick={() => go(current - 1)}
          className={`${baseBtn} border-gray-200 bg-white text-gray-600 hover:bg-gray-50`}
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>

        {getPageItems(current, pageCount).map((item, i) =>
          item === "ellipsis" ? (
            <span key={`ellipsis-${i}`} aria-hidden="true" className="px-1">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-label={`Page ${item}`}
              aria-current={item === current ? "page" : undefined}
              disabled={disabled}
              onClick={() => go(item)}
              className={`${baseBtn} ${
                item === current
                  ? "border-emerald-900 bg-emerald-900 font-semibold text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              {fmt.format(item)}
            </button>
          )
        )}

        <button
          type="button"
          aria-label="Next page"
          disabled={disabled || current >= pageCount}
          onClick={() => go(current + 1)}
          className={`${baseBtn} border-gray-200 bg-white text-gray-600 hover:bg-gray-50`}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}