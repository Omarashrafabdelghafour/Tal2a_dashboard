import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { readStoredSession, useAuthStore } from "../pages/auth/authStore";
import { useRateLimitStore } from "./rateLimitStore";

const baseURL =
  import.meta.env.VITE_API_URL || "https://tal2a-staging.onrender.com";

const axiosInstance = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

const refreshClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

function handleRateLimitError(error: AxiosError) {
  if (error.response?.status !== 429) return;

  const retryAfterHeader = error.response.headers?.["retry-after"];
  const parsedRetryAfter = retryAfterHeader ? Number(retryAfterHeader) : NaN;
  const seconds =
    Number.isFinite(parsedRetryAfter) && parsedRetryAfter > 0
      ? parsedRetryAfter
      : 60;

  const data = error.response.data as { message?: unknown } | undefined;
  const message = typeof data?.message === "string" ? data.message : null;

  useRateLimitStore.getState().triggerRateLimit(seconds, message);
}

refreshClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    handleRateLimitError(error);
    return Promise.reject(error);
  },
);


type RefreshResponse = {
  statusCode: number;
  message: string;
  body: {
    token: string;
    refreshToken?: string; 
  };
};

//  Single-flight refresh 
let refreshPromise: Promise<string> | null = null;

export function refreshAccessToken(): Promise<string> {
  refreshPromise ??= (async () => {
    const state = useAuthStore.getState();
    if (state.expiresAt !== null && Date.now() >= state.expiresAt) {
      state.clearSession();
      throw new Error("Session expired");
    }

    const stored = readStoredSession();
    if (stored && stored.accessToken !== state.accessToken) {
      state.syncFromStorage();
      return stored.accessToken;
    }

    const refreshToken = state.refreshToken;
    if (!refreshToken) throw new Error("No refresh token");

    const { data } = await refreshClient.post<RefreshResponse>("/admin/refresh", {
      refreshToken,
    });

    useAuthStore.getState().setSession({
      accessToken: data.body.token,
      refreshToken: data.body.refreshToken,
    });
    return data.body.token;
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

//  Request: add access token to every request
axiosInstance.interceptors.request.use((config) => {
  const { accessToken, expiresAt, clearSession } = useAuthStore.getState();
  if (expiresAt !== null && Date.now() >= expiresAt) {
    clearSession();
    return config;
  }
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const isAuthRoute = (url?: string) =>
  !!url && (url.includes("/admin/login") || url.includes("/admin/refresh"));

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    handleRateLimitError(error);

    const original = error.config as RetriableConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !original ||
      original._retry ||
      isAuthRoute(original.url)
    ) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      const token = await refreshAccessToken();
      original.headers.Authorization = `Bearer ${token}`;
      return axiosInstance(original);
    } catch (refreshError) {
      if (!(axios.isAxiosError(refreshError) && refreshError.response?.status === 429)) {
        useAuthStore.getState().clearSession();
      }
      return Promise.reject(refreshError);
    }
  },
);

export default axiosInstance;