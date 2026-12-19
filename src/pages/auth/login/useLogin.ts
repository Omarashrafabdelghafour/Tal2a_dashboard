
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../authStore";
import { loginAPI } from "./loginAPI";
import type { LoginFormValues } from "./schema";

export const useLogin = () => {
  const queryClient = useQueryClient();
  const setSession = useAuthStore((s) => s.setSession);

  return useMutation({
    mutationFn: (credentials: LoginFormValues) => loginAPI(credentials),
    onSuccess: ({ accessToken, refreshToken, admin }) => {
      setSession({
        accessToken,
        refreshToken,
        user: { name: admin.name, email: admin.email, role: admin.role, id: admin._id },
        resetExpiry: true,
      });
      queryClient.setQueryData(["auth", "me"], admin);
    },
  });
};
