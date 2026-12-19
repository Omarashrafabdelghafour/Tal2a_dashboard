import axiosInstance from "@/lib/axios";
import type { BanUserFormValues } from "./banUserSchema";

export type BanUserVars = { userId: string; values: BanUserFormValues };

type BanUserRequest = {
  blocked: boolean;
};

export type BanUserResponse = { user: { _id: string; blocked: boolean } };

export const banUserAPI = async ({ userId }: BanUserVars): Promise<BanUserResponse> => {
  const payload: BanUserRequest = {
    blocked: true,
  };

  const { data } = await axiosInstance.patch<BanUserResponse>(
    `admin-dashboard/users/${encodeURIComponent(userId)}/ban`,
    payload
  );
  return data;
};