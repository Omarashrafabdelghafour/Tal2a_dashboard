import { Clock, X } from "lucide-react";
import { useRateLimitStore } from "@/lib/rateLimitStore";

export function RateLimitPopup() {
  const isOpen = useRateLimitStore((s) => s.isOpen);
  const remainingSeconds = useRateLimitStore((s) => s.remainingSeconds);
  const totalSeconds = useRateLimitStore((s) => s.totalSeconds);
  const message = useRateLimitStore((s) => s.message);
  const clearRateLimit = useRateLimitStore((s) => s.clearRateLimit);

  if (!isOpen) return null;

  const progressPercent =
    totalSeconds > 0
      ? Math.max(0, Math.min(100, (remainingSeconds / totalSeconds) * 100))
      : 0;

  return (
    <div
      role="alertdialog"
      aria-live="assertive"
      aria-label="Rate limit warning"
      className="fixed top-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 overflow-hidden rounded-2xl border border-red-200 bg-white shadow-xl"
    >
      <div className="flex items-start gap-3.5 p-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
          <Clock className="size-5" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-gray-900">
              Too many requests
            </h3>
            <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold tabular-nums text-red-700">
              {remainingSeconds}s
            </span>
          </div>

          <p className="mt-1 text-xs leading-relaxed text-gray-600">
            {remainingSeconds > 0 ? (
              <>
                Rate limit exceeded. Please wait{" "}
                <span className="font-semibold tabular-nums text-red-600">
                  {remainingSeconds}s
                </span>{" "}
                before sending another request.
              </>
            ) : (
              "Cooldown finished. You can try again now."
            )}
          </p>

          {message && (
            <p className="mt-1 truncate text-[11px] text-gray-400">{message}</p>
          )}
        </div>

        <button
          type="button"
          onClick={clearRateLimit}
          aria-label="Dismiss rate limit message"
          className="shrink-0 cursor-pointer rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="h-1 w-full bg-red-100">
        <div
          className="h-full bg-red-600 transition-[width] duration-250 ease-linear"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
