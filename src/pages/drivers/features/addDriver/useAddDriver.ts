import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addDriverAPI } from "./addDriverAPI";
import { driversKeys } from "../driversKeys";

export const useAddDriver = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addDriverAPI,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: driversKeys.all });
    },
  });
};