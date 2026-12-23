import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteBrandAPI } from "./deleteBrandAPI";
import { brandsKeys } from "../getAllBrands/brandsKeys";

export const useDeleteBrand = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBrandAPI,
    onSuccess: () => {
      // Refreshes the brands list (and its total) after a delete
      queryClient.invalidateQueries({ queryKey: brandsKeys.all });
    },
  });
};