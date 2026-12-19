import { useMutation, useQueryClient } from "@tanstack/react-query";
import { banUserAPI } from "./banUserAPI";
import toast from "react-hot-toast";

export const useBanUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: banUserAPI,
    onSuccess: () => {
      toast.success('User banned successfully!'); 
      // Refreshes the users list
      void queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: () => {
      toast.error(`Failed to ban user. Please try again.`);
    }
  });
};