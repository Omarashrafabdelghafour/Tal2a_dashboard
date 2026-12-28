import { create } from "zustand";
import type { OrderStreamCounts, OrderStreamEvent } from "../types";

export type StreamConnectionStatus =
  | "connecting"
  | "connected"
  | "disconnected";

const SOUND_PREF_KEY = "tal2a_order_sound_enabled";
const MAX_STORED_EVENTS = 30;

function readInitialSoundPref(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(SOUND_PREF_KEY);
    return raw === null ? true : raw === "true";
  } catch {
    return true;
  }
}

type OrderStreamState = {
  connectionStatus: StreamConnectionStatus;
  events: OrderStreamEvent[];
  unreadCount: number;
  latestCounts: OrderStreamCounts | null;
  soundEnabled: boolean;
  setConnectionStatus: (status: StreamConnectionStatus) => void;
  setLatestCounts: (counts: OrderStreamCounts) => void;
  pushEvent: (event: OrderStreamEvent) => void;
  markAllRead: () => void;
  clearEvents: () => void;
  toggleSound: () => void;
  reset: () => void;
};

export const useOrderStreamStore = create<OrderStreamState>((set, get) => ({
  connectionStatus: "disconnected",
  events: [],
  unreadCount: 0,
  latestCounts: null,
  soundEnabled: readInitialSoundPref(),

  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),

  setLatestCounts: (latestCounts) => set({ latestCounts }),

  pushEvent: (event) =>
    set((state) => ({
      events: [event, ...state.events].slice(0, MAX_STORED_EVENTS),
      unreadCount: state.unreadCount + 1,
      latestCounts: event.counts ?? state.latestCounts,
    })),

  markAllRead: () => set({ unreadCount: 0 }),

  clearEvents: () => set({ events: [], unreadCount: 0 }),

  toggleSound: () => {
    const next = !get().soundEnabled;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(SOUND_PREF_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
    }
    set({ soundEnabled: next });
  },

  reset: () =>
    set({
      connectionStatus: "disconnected",
      events: [],
      unreadCount: 0,
      latestCounts: null,
    }),
}));
