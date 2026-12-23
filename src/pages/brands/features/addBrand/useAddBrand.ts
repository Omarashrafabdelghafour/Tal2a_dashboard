import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addBrandAPI } from "./addBrandAPI";
import { brandsKeys } from "../getAllBrands/brandsKeys";
import toast from 'react-hot-toast';

export const useAddBrand = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addBrandAPI,
    onSuccess: () => {
      // Show toast notification on success
      toast.success('Brand added successfully!');
      queryClient.invalidateQueries({ queryKey: brandsKeys.all });
    },
  });
};