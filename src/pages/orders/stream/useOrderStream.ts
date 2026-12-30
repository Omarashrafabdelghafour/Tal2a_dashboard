import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import axiosInstance, { refreshAccessToken } from "@/lib/axios";
import {
  initNotificationAudioUnlock,
  playOrderNotificationSound,
} from "@/lib/notificationSound";
import { useAuthStore } from "@/pages/auth/authStore";
import { dashboardKeys } from "@/pages/dashboard/features/OrdersPieChart/dashboardKeys";
import { shortId } from "@/pages/users/features/utils";
import { ordersKeys } from "../getAllorders/ordersKeys";
import type { OrderStreamCounts, OrderStreamEvent } from "../types";
import { useOrderStreamStore } from "./orderStreamStore";

const STALE_AFTER_HIDDEN_MS = 15_000;
const MIN_RESUME_GAP_MS = 1_000;

function formatEventSummary(event: OrderStreamEvent): string {
  const idLabel = event.orderId ? shortId(event.orderId) : "";
  const statusLabel = event.status?.replace(/_/g, " ") ?? "";

  if (event.eventType === "order.created") {
    return `New order ${idLabel} · ${event.brand || "Tal2a"} (${statusLabel})`;
  }
  return `Order ${idLabel} · ${event.brand || "Tal2a"} → ${statusLabel}`;
}

function parseSseDataPayload(raw: string): OrderStreamEvent | null {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const unwrapped =
      parsed.body && typeof parsed.body === "object"
        ? (parsed.body as Record<string, unknown>)
        : parsed.data && typeof parsed.data === "object"
          ? (parsed.data as Record<string, unknown>)
          : parsed;

    return unwrapped as unknown as OrderStreamEvent;
  } catch {
    return null;
  }
}

export function useOrderStream() {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));
  const queryClient = useQueryClient();

  useEffect(() => {
    initNotificationAudioUnlock();
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      useOrderStreamStore.getState().reset();
      return;
    }

    const baseURL = (axiosInstance.defaults.baseURL ?? "").replace(/\/+$/, "");
    const streamUrl = `${baseURL}/admin-dashboard/orders/stream`;

    let cancelled = false;
    let reconnectAttempt = 0;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let activeController: AbortController | null = null;
    let lastConnectStartedAt = 0;
    let lastStreamActivityAt = 0;
    let hiddenSince: number | null =
      document.visibilityState === "hidden" ? Date.now() : null;

    const clearReconnectTimer = () => {
      if (reconnectTimer !== null) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    };

    const scheduleReconnect = () => {
      if (cancelled) return;
      clearReconnectTimer();

      const delayMs =
        reconnectAttempt === 0
          ? 500
          : Math.min(15_000, 2000 * Math.pow(1.5, reconnectAttempt - 1));

      useOrderStreamStore
        .getState()
        .setConnectionStatus(
          reconnectAttempt === 0 ? "connecting" : "disconnected",
        );

      reconnectAttempt += 1;
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        void connect("retry");
      }, delayMs);
    };

    const connect = async (
      reason: "initial" | "retry" | "resume" = "initial",
    ) => {
      if (cancelled) return;

      const token = useAuthStore.getState().accessToken;
      if (!token) return;

      clearReconnectTimer();

      const previousController = activeController;
      const controller = new AbortController();
      activeController = controller;
      lastConnectStartedAt = Date.now();
      previousController?.abort();

      if (useOrderStreamStore.getState().connectionStatus !== "connected") {
        useOrderStreamStore.getState().setConnectionStatus("connecting");
      }

      try {
        let response = await fetch(streamUrl, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "text/event-stream",
          },
          cache: "no-store",
          signal: controller.signal,
        });

        if (response.status === 401) {
          const freshToken = await refreshAccessToken();
          response = await fetch(streamUrl, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${freshToken}`,
              Accept: "text/event-stream",
            },
            cache: "no-store",
            signal: controller.signal,
          });
        }

        if (cancelled || activeController !== controller) return;

        if (!response.ok || !response.body) {
          throw new Error(`Stream failed with status ${response.status}`);
        }

        reconnectAttempt = 0;
        lastStreamActivityAt = Date.now();
        useOrderStreamStore.getState().setConnectionStatus("connected");

        if (reason !== "initial") {
          void queryClient.invalidateQueries({ queryKey: ordersKeys.all });
          void queryClient.invalidateQueries({
            queryKey: dashboardKeys.all,
          });
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";

        while (!cancelled && activeController === controller) {
          const { value, done } = await reader.read();
          if (done) break;

          lastStreamActivityAt = Date.now();
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split(/\r?\n\r?\n/);
          buffer = frames.pop() ?? "";

          for (const frame of frames) {
            const lines = frame.split(/\r?\n/);
            const dataLines: string[] = [];
            let eventName = "";

            for (const line of lines) {
              if (!line || line.startsWith(":")) continue;
              if (line.startsWith("event:")) {
                eventName = line.slice(6).trim();
              } else if (line.startsWith("data:")) {
                dataLines.push(line.slice(5).trimStart());
              }
            }

            if (dataLines.length === 0) continue;

            const payload = parseSseDataPayload(dataLines.join("\n"));
            if (!payload) continue;

            // Initial handshake / counts snapshot without an order event
            if (
              eventName === "connected" ||
              eventName === "counts" ||
              !payload.orderId
            ) {
              if (payload.counts) {
                useOrderStreamStore
                  .getState()
                  .setLatestCounts(payload.counts as OrderStreamCounts);
              }
              continue;
            }

            const store = useOrderStreamStore.getState();
            store.pushEvent(payload);

            if (store.soundEnabled) {
              playOrderNotificationSound();
            }

            toast.success(formatEventSummary(payload), {
              id: `order-sse-${payload.orderId}-${payload.ts ?? Date.now()}`,
              duration: 4500,
            });

            void queryClient.invalidateQueries({ queryKey: ordersKeys.all });
            void queryClient.invalidateQueries({
              queryKey: dashboardKeys.all,
            });
          }
        }

        if (!cancelled && activeController === controller) {
          activeController = null;
          scheduleReconnect();
        }
      } catch (err) {
        if (cancelled || activeController !== controller) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        activeController = null;
        scheduleReconnect();
      }
    };

    const resumeStream = (hiddenDurationMs: number) => {
      if (cancelled) return;
      if (Date.now() - lastConnectStartedAt < MIN_RESUME_GAP_MS) return;

      const status = useOrderStreamStore.getState().connectionStatus;

      if (!activeController || status === "disconnected") {
        reconnectAttempt = 0;
        void connect("resume");
        return;
      }

      if (status === "connecting") {
        return;
      }

      // If the tab was minimized/backgrounded long enough for the socket to go stale silently,
      // cycle the connection cleanly on return.
      const idleDurationMs = Date.now() - lastStreamActivityAt;
      if (
        hiddenDurationMs >= STALE_AFTER_HIDDEN_MS &&
        idleDurationMs >= STALE_AFTER_HIDDEN_MS
      ) {
        reconnectAttempt = 0;
        void connect("resume");
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        hiddenSince = Date.now();
        return;
      }

      const hiddenDurationMs =
        hiddenSince !== null ? Date.now() - hiddenSince : 0;
      hiddenSince = null;
      resumeStream(hiddenDurationMs);
    };

    const handleFocus = () => {
      resumeStream(0);
    };

    const handleOnline = () => {
      reconnectAttempt = 0;
      void connect("resume");
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("online", handleOnline);

    void connect("initial");

    return () => {
      cancelled = true;
      clearReconnectTimer();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("online", handleOnline);
      activeController?.abort();
      activeController = null;
      useOrderStreamStore.getState().setConnectionStatus("disconnected");
    };
  }, [isAuthenticated, queryClient]);
}
