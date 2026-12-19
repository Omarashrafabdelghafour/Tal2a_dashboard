import { create } from "zustand";

export const AUTH_STORAGE_KEY = "tal2a_auth_session";
export const SESSION_DURATION_MS = 6 * 60 * 60 * 1000; // 6 hours

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

type StoredAuthSession = {
  accessToken: string;
  refreshToken: string | null;
  user: AuthUser | null;
  expiresAt: number;
};

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  expiresAt: number | null;
  isInitialized: boolean;
  setSession: (session: {
    accessToken: string;
    refreshToken?: string | null;
    user?: AuthUser | null;
    resetExpiry?: boolean;
  }) => void;
  clearSession: () => void;
  setInitialized: () => void;
  syncFromStorage: () => void;
};

let expiryTimeoutId: ReturnType<typeof setTimeout> | null = null;

function clearExpiryTimer() {
  if (expiryTimeoutId !== null) {
    clearTimeout(expiryTimeoutId);
    expiryTimeoutId = null;
  }
}

export function readStoredSession(): StoredAuthSession | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredAuthSession>;
    if (
      typeof parsed?.accessToken !== "string" ||
      !parsed.accessToken ||
      typeof parsed?.expiresAt !== "number"
    ) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }

    if (Date.now() >= parsed.expiresAt) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }

    return {
      accessToken: parsed.accessToken,
      refreshToken: typeof parsed.refreshToken === "string" ? parsed.refreshToken : null,
      user: parsed.user ?? null,
      expiresAt: parsed.expiresAt,
    };
  } catch {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

function writeStoredSession(session: StoredAuthSession) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota / privacy mode errors cleanly
  }
}

function removeStoredSession() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function scheduleSessionExpiry(expiresAt: number | null, onExpire: () => void) {
  clearExpiryTimer();
  if (expiresAt === null) return;

  const remainingMs = expiresAt - Date.now();
  if (remainingMs <= 0) {
    onExpire();
    return;
  }

  expiryTimeoutId = setTimeout(onExpire, remainingMs);
}

const initialSession = readStoredSession();

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: initialSession?.accessToken ?? null,
  refreshToken: initialSession?.refreshToken ?? null,
  user: initialSession?.user ?? null,
  expiresAt: initialSession?.expiresAt ?? null,
  isInitialized: false,

  setSession: ({ accessToken, refreshToken, user, resetExpiry }) => {
    const state = get();
    const nextRefreshToken =
      refreshToken !== undefined ? refreshToken : state.refreshToken;
    const nextUser = user !== undefined ? user : state.user;
    const hasValidExistingExpiry =
      state.expiresAt !== null && state.expiresAt > Date.now();
    const nextExpiresAt =
      resetExpiry || !hasValidExistingExpiry
        ? Date.now() + SESSION_DURATION_MS
        : state.expiresAt!;

    writeStoredSession({
      accessToken,
      refreshToken: nextRefreshToken,
      user: nextUser,
      expiresAt: nextExpiresAt,
    });

    scheduleSessionExpiry(nextExpiresAt, () => {
      get().clearSession();
    });

    set({
      accessToken,
      refreshToken: nextRefreshToken,
      user: nextUser,
      expiresAt: nextExpiresAt,
    });
  },

  clearSession: () => {
    clearExpiryTimer();
    removeStoredSession();
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      expiresAt: null,
    });
  },

  setInitialized: () => set({ isInitialized: true }),

  syncFromStorage: () => {
    const stored = readStoredSession();
    if (!stored) {
      clearExpiryTimer();
      set({
        accessToken: null,
        refreshToken: null,
        user: null,
        expiresAt: null,
      });
      return;
    }

    scheduleSessionExpiry(stored.expiresAt, () => {
      get().clearSession();
    });

    set({
      accessToken: stored.accessToken,
      refreshToken: stored.refreshToken,
      user: stored.user,
      expiresAt: stored.expiresAt,
    });
  },
}));

if (typeof window !== "undefined") {
  if (initialSession) {
    scheduleSessionExpiry(initialSession.expiresAt, () => {
      useAuthStore.getState().clearSession();
    });
  }

  window.addEventListener("storage", (event) => {
    if (event.key === AUTH_STORAGE_KEY || event.key === null) {
      useAuthStore.getState().syncFromStorage();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      useAuthStore.getState().syncFromStorage();
    }
  });
}
