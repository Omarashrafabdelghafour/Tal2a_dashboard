import { useEffect } from "react";
import { refreshAccessToken } from "@/lib/axios";
import { useAuthStore } from "./authStore";

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const isInitialized = useAuthStore((s) => s.isInitialized);

  useEffect(() => {
    const store = useAuthStore.getState();
    store.syncFromStorage();

    const { accessToken, refreshToken, expiresAt, clearSession, setInitialized } =
      useAuthStore.getState();

    if (expiresAt !== null && Date.now() >= expiresAt) {
      clearSession();
      setInitialized();
      return;
    }

    if (accessToken) {
      setInitialized();
      return;
    }

    if (!refreshToken) {
      clearSession();
      setInitialized();
      return;
    }

    refreshAccessToken()
      .catch(() => {
        clearSession();
      })
      .finally(() => setInitialized());
  }, []);

  if (!isInitialized) {
    return <div className="grid min-h-screen place-items-center text-sm text-gray-500">Loading…</div>;
  }

  return <>{children}</>;
}
