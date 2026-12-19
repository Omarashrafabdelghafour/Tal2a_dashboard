import { useEffect } from "react";
import { refreshAccessToken } from "@/lib/axios";
import { useAuthStore } from "./authStore";

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const isInitialized = useAuthStore((s) => s.isInitialized);

  useEffect(() => {
    refreshAccessToken()
      .catch(() => {
        useAuthStore.getState().clearSession();
      })
      .finally(() => useAuthStore.getState().setInitialized());
  }, []);

  if (!isInitialized) {
    return <div className="grid min-h-screen place-items-center text-sm text-gray-500">Loading…</div>;
  }

  return <>{children}</>;
}