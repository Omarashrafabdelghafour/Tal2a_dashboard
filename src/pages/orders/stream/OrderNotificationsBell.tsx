import { useEffect, useRef, useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { playOrderNotificationSound } from "@/lib/notificationSound";
import { shortId } from "@/pages/users/features/utils";
import { ROUTES } from "@/routes/routePaths";
import { useOrderStreamStore } from "./orderStreamStore";
import { useOrderStream } from "./useOrderStream";

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-sky-50 text-sky-700",
  assigned_to_driver: "bg-violet-50 text-violet-700",
  on_the_way: "bg-teal-50 text-teal-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
};

export function OrderNotificationsBell() {
  useOrderStream();

  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const connectionStatus = useOrderStreamStore((s) => s.connectionStatus);
  const events = useOrderStreamStore((s) => s.events);
  const unreadCount = useOrderStreamStore((s) => s.unreadCount);
  const latestCounts = useOrderStreamStore((s) => s.latestCounts);
  const soundEnabled = useOrderStreamStore((s) => s.soundEnabled);
  const markAllRead = useOrderStreamStore((s) => s.markAllRead);
  const clearEvents = useOrderStreamStore((s) => s.clearEvents);
  const toggleSound = useOrderStreamStore((s) => s.toggleSound);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleToggleOpen = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next && unreadCount > 0) {
        markAllRead();
      }
      return next;
    });
  };

  const statusDotClass =
    connectionStatus === "connected"
      ? "bg-emerald-500"
      : connectionStatus === "connecting"
        ? "bg-amber-400 animate-pulse"
        : "bg-gray-300";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-label="Order live notifications"
        aria-expanded={open}
        title={`Order live stream (${connectionStatus})`}
        className="relative inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 transition-colors hover:bg-gray-50"
      >
        <Bell size={17} aria-hidden="true" />

        {/* Live SSE connection indicator */}
        <span
          aria-hidden="true"
          className={`absolute bottom-1.5 right-1.5 size-2 rounded-full ring-2 ring-white ${statusDotClass}`}
        />

        {/* Unread counter badge */}
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1 py-0.5 text-[10px] font-bold leading-none text-white tabular-nums">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Live order updates"
          className="absolute right-0 top-12 z-40 w-80 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl sm:w-96"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-gray-900">
                Live Order Stream
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium capitalize text-gray-700">
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${statusDotClass}`}
                />
                {connectionStatus}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleSound}
                title={soundEnabled ? "Mute notification sound" : "Enable notification sound"}
                aria-label={soundEnabled ? "Mute notification sound" : "Enable notification sound"}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
              >
                {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>

              <button
                type="button"
                onClick={() => playOrderNotificationSound()}
                className="cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-50"
              >
                Test sound
              </button>

              {events.length > 0 && (
                <button
                  type="button"
                  onClick={clearEvents}
                  aria-label="Clear notifications"
                  title="Clear notifications"
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-red-600"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Live Order Counts Snapshot */}
          {latestCounts && (
            <div className="grid grid-cols-4 gap-1.5 border-b border-gray-100 bg-gray-50/70 px-3 py-2.5 text-center text-[11px]">
              <div className="rounded-lg bg-white p-1.5 shadow-2xs">
                <p className="text-gray-400">Total</p>
                <p className="font-bold tabular-nums text-gray-900">
                  {latestCounts.total}
                </p>
              </div>
              <div className="rounded-lg bg-white p-1.5 shadow-2xs">
                <p className="text-amber-600">Pending</p>
                <p className="font-bold tabular-nums text-amber-700">
                  {latestCounts.pending}
                </p>
              </div>
              <div className="rounded-lg bg-white p-1.5 shadow-2xs">
                <p className="text-teal-600">On way</p>
                <p className="font-bold tabular-nums text-teal-700">
                  {latestCounts.on_the_way}
                </p>
              </div>
              <div className="rounded-lg bg-white p-1.5 shadow-2xs">
                <p className="text-emerald-600">Delivered</p>
                <p className="font-bold tabular-nums text-emerald-700">
                  {latestCounts.delivered}
                </p>
              </div>
            </div>
          )}

          {/* Events List */}
          <div className="max-h-80 divide-y divide-gray-100 overflow-y-auto">
            {events.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <CheckCheck
                  size={22}
                  aria-hidden="true"
                  className="mx-auto text-gray-300"
                />
                <p className="mt-2 text-xs text-gray-500">
                  Listening for live order updates…
                </p>
              </div>
            ) : (
              events.map((evt, idx) => {
                const badgeClass =
                  STATUS_BADGE[evt.status] ?? "bg-gray-100 text-gray-600";
                const timeStr = evt.ts
                  ? new Date(evt.ts).toLocaleTimeString([], {
                      hour: "numeric",
                      minute: "2-digit",
                    })
                  : "";

                return (
                  <button
                    key={`${evt.orderId}-${evt.ts}-${idx}`}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(
                        `${ROUTES.ORDERS}/${encodeURIComponent(evt.orderId)}`,
                      );
                    }}
                    className="flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-gray-900">
                          {shortId(evt.orderId)}
                        </span>
                        <span className="text-xs font-medium text-emerald-800">
                          {evt.brand}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${badgeClass}`}
                        >
                          {evt.status.replace(/_/g, " ")}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-gray-500">
                        {evt.eventType}
                        {evt.userEmail ? ` · ${evt.userEmail}` : ""}
                      </p>
                      {evt.driverName && (
                        <p className="truncate text-[11px] text-gray-400">
                          Driver: {evt.driverName}
                          {evt.driverPhone ? ` (${evt.driverPhone})` : ""}
                        </p>
                      )}
                    </div>
                    {timeStr && (
                      <span className="shrink-0 text-[10px] tabular-nums text-gray-400">
                        {timeStr}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
