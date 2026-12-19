import { useQuery } from "@tanstack/react-query";
import { getUserByIdAPI } from "./userDetailsAPI";
import { usersKeys } from "../getAllUsers/useUsers";

export const userDetailKey = (userId: string) =>
  [...usersKeys.all, "detail", userId] as const; // under ["users"], so ban/add invalidate it too

export const useUser = (userId: string | undefined) =>
  useQuery({
    queryKey: userDetailKey(userId ?? ""),
    queryFn: ({ signal }) => getUserByIdAPI(userId!, signal),
    enabled: !!userId,
  });