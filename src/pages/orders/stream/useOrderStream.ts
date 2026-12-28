import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import axiosInstance, { refreshAccessToken } from "@/lib/axios";
import {
  initNotificationAudioUnlock,
  playOrderNotificationSound,
} from "@/lib/notificationSound";
import { useAuthStore } from "@/pages/auth/authStore";
import { dashboardKeys } from "@/pages/dashboard/features/useTotalCounts";
import { shortId } from "@/pages/users/features/utils";
import { ordersKeys } from "../getAllorders/ordersKeys";
import type { OrderStreamCounts, OrderStreamEvent } from "../types";
import { useOrderStreamStore } from "./orderStreamStore";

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
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();

  useEffect(() => {
    initNotificationAudioUnlock();
  }, []);

  useEffect(() => {
    if (!accessToken) {
      useOrderStreamStore.getState().reset();
      return;
    }

    const baseURL = (axiosInstance.defaults.baseURL ?? "").replace(/\/+$/, "");
    const streamUrl = `${baseURL}/admin-dashboard/orders/stream`;

    let cancelled = false;
    let reconnectAttempt = 0;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let activeController: AbortController | null = null;

    const scheduleReconnect = () => {
      if (cancelled) return;
      const delayMs = Math.min(30_000, 3000 * Math.pow(1.5, reconnectAttempt));
      reconnectAttempt += 1;
      useOrderStreamStore.getState().setConnectionStatus("disconnected");
      reconnectTimer = setTimeout(() => {
        void connect();
      }, delayMs);
    };

    const connect = async () => {
      if (cancelled) return;

      const token = useAuthStore.getState().accessToken;
      if (!token) return;

      activeController = new AbortController();
      useOrderStreamStore.getState().setConnectionStatus("connecting");

      try {
        let response = await fetch(streamUrl, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "text/event-stream",
          },
          signal: activeController.signal,
        });

        if (response.status === 401) {
          const freshToken = await refreshAccessToken();
          response = await fetch(streamUrl, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${freshToken}`,
              Accept: "text/event-stream",
            },
            signal: activeController.signal,
          });
        }

        if (!response.ok || !response.body) {
          throw new Error(`Stream failed with status ${response.status}`);
        }

        reconnectAttempt = 0;
        useOrderStreamStore.getState().setConnectionStatus("connected");

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";

        while (!cancelled) {
          const { value, done } = await reader.read();
          if (done) break;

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
              queryKey: dashboardKeys.totalCounts(),
            });
          }
        }

        if (!cancelled) {
          scheduleReconnect();
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        scheduleReconnect();
      }
    };

    void connect();

    return () => {
      cancelled = true;
      if (reconnectTimer !== null) clearTimeout(reconnectTimer);
      activeController?.abort();
      useOrderStreamStore.getState().setConnectionStatus("disconnected");
    };
  }, [accessToken, queryClient]);
}
