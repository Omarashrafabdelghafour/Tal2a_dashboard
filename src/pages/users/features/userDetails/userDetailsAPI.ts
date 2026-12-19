import axiosInstance from "@/lib/axios";
import type { User, UserDetailsResponse } from "../types";

export const getUserByIdAPI = async (
  userId: string,
  signal?: AbortSignal
): Promise<User> => {
  const { data } = await axiosInstance.get<UserDetailsResponse>(
    `admin-dashboard/users/${encodeURIComponent(userId)}`,
    { signal }
  );
  return data.body; 
};