import { create } from "zustand";

type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  isInitialized: boolean;
  setSession: (session: {
    accessToken: string;
    refreshToken?: string;
    user?: AuthUser;
  }) => void;
  clearSession: () => void;
  setInitialized: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  isInitialized: false,

  setSession: ({ accessToken, refreshToken, user }) =>
    set((state) => ({
      accessToken,
      refreshToken: refreshToken ?? state.refreshToken,
      user: user ?? state.user,
    })),

  clearSession: () => set({ accessToken: null, refreshToken: null, user: null }),

  setInitialized: () => set({ isInitialized: true }),
}));