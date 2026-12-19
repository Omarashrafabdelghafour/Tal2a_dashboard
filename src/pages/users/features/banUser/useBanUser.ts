import { useMutation, useQueryClient } from "@tanstack/react-query";
import { banUserAPI } from "./banUserAPI";
import toast from "react-hot-toast";

export const useBanUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: banUserAPI,
    onSuccess: (_data, vars) => {
      toast.success(
        vars.blocked
          ? "User banned successfully!"
          : "Ban removed — user is now active!"
      );
      // Refreshes the users list and user details view
      void queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (_error, vars) => {
      toast.error(
        vars.blocked
          ? "Failed to ban user. Please try again."
          : "Failed to remove ban. Please try again."
      );
    },
  });
};
