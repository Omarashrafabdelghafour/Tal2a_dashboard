import axiosInstance from "@/lib/axios";
import type { UsersListResponse, UsersQuery } from "../types";

export const getUsersAPI = async (
  query: UsersQuery,
  signal?: AbortSignal,
): Promise<UsersListResponse> => {
  const { data } = await axiosInstance.get<UsersListResponse>(
    "/admin-dashboard/users",
    {
      params: {
        page: query.page,
        limit: query.limit,
        search: query.search || undefined,
        role: query.role || undefined,
        blocked: query.blocked,
      },
      signal, // lets react-query cancel stale requests
    },
  );
  return data;
};
