import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getUsersAPI } from "./usersAPI";
import type { UsersQuery } from "../types";

export const usersKeys = {
  all: ["users"] as const, // useAddUser / useBanUser invalidate this prefix
  list: (query: UsersQuery) => [...usersKeys.all, "list", query] as const,
};

export const useUsers = (query: UsersQuery) =>
  useQuery({
    queryKey: usersKeys.list(query),
    queryFn: ({ signal }) => getUsersAPI(query, signal),
    placeholderData: keepPreviousData, 
  });