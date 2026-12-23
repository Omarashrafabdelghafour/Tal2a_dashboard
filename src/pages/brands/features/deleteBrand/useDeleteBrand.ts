import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteBrandAPI } from "./deleteBrandAPI";

export const useDeleteBrand = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBrandAPI,
    onSuccess: () => {
      // Refreshes the brands list (and its total) after a delete
      queryClient.invalidateQueries({ queryKey: ["Brands"] });
    },
  });
};