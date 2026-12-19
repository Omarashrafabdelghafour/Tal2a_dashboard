import { create } from "zustand";

const DEFAULT_RATE_LIMIT_SECONDS = 60;

type RateLimitState = {
  isOpen: boolean;
  remainingSeconds: number;
  totalSeconds: number;
  expiresAt: number | null;
  message: string | null;
  triggerRateLimit: (seconds?: number, message?: string | null) => void;
  clearRateLimit: () => void;
};

let countdownIntervalId: ReturnType<typeof setInterval> | null = null;
let autoCloseTimeoutId: ReturnType<typeof setTimeout> | null = null;

function clearTimers() {
  if (countdownIntervalId !== null) {
    clearInterval(countdownIntervalId);
    countdownIntervalId = null;
  }
  if (autoCloseTimeoutId !== null) {
    clearTimeout(autoCloseTimeoutId);
    autoCloseTimeoutId = null;
  }
}

export const useRateLimitStore = create<RateLimitState>((set, get) => ({
  isOpen: false,
  remainingSeconds: 0,
  totalSeconds: DEFAULT_RATE_LIMIT_SECONDS,
  expiresAt: null,
  message: null,

  triggerRateLimit: (seconds = DEFAULT_RATE_LIMIT_SECONDS, message = null) => {
    const safeSeconds =
      Number.isFinite(seconds) && seconds > 0
        ? Math.ceil(seconds)
        : DEFAULT_RATE_LIMIT_SECONDS;

    const now = Date.now();
    const nextExpiresAt = now + safeSeconds * 1000;
    const current = get();

    // If a countdown is already active and runs at least as long, keep it smooth without resetting
    if (
      current.isOpen &&
      current.expiresAt !== null &&
      current.expiresAt >= nextExpiresAt - 1000
    ) {
      return;
    }

    clearTimers();

    set({
      isOpen: true,
      remainingSeconds: safeSeconds,
      totalSeconds: safeSeconds,
      expiresAt: nextExpiresAt,
      message: message ?? current.message,
    });

    countdownIntervalId = setInterval(() => {
      const expiresAt = get().expiresAt;
      if (expiresAt === null) {
        clearTimers();
        return;
      }

      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      if (remaining !== get().remainingSeconds) {
        set({ remainingSeconds: remaining });
      }

      if (remaining <= 0) {
        if (countdownIntervalId !== null) {
          clearInterval(countdownIntervalId);
          countdownIntervalId = null;
        }
        autoCloseTimeoutId = setTimeout(() => {
          get().clearRateLimit();
        }, 1000);
      }
    }, 250);
  },

  clearRateLimit: () => {
    clearTimers();
    set({
      isOpen: false,
      remainingSeconds: 0,
      totalSeconds: DEFAULT_RATE_LIMIT_SECONDS,
      expiresAt: null,
      message: null,
    });
  },
}));
