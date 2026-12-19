import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addUserAPI } from "./addUserAPI";
import toast from 'react-hot-toast';

export const useAddUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addUserAPI,
    onSuccess: () => {
      // Show toast notification on success
      toast.success('User added successfully!');
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};