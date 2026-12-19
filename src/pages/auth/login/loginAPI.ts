import axiosInstance from "@/lib/axios";
import type { LoginFormValues } from "./schema";

export type LoginResponse = {
  statusCode: number;
  message: string;
  body: {
    admin: {
      _id: string;
      name: string;
      email: string;
      phone: string;
      role: string;
      isActive: boolean;
    };
    token: string;
    refreshToken: string;
  };
};

export type LoginResult = {
  accessToken: string;
  refreshToken: string;
  admin: LoginResponse["body"]["admin"];
};

export const loginAPI = async (credentials: LoginFormValues): Promise<LoginResult> => {
  const { data } = await axiosInstance.post<LoginResponse>("/admin/login", credentials);
  return { accessToken: data.body.token, refreshToken: data.body.refreshToken, admin: data.body.admin };
};