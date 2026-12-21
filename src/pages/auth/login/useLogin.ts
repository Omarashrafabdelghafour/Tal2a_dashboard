import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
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
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 429) return;
        if (!error.response) {
          toast.error("Cannot reach server. Check your network, CORS, or API URL.");
          return;
        }
        const message = (error.response.data as { message?: unknown } | undefined)?.message;
        toast.error(typeof message === "string" ? message : "Invalid email or password.");
        return;
      }
      toast.error("Login failed. Please try again.");
    },
  });
};
