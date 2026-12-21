import axiosInstance from "@/lib/axios";
import type { Brand } from "../types";

export type AddBrandRequest = Omit<Brand, "_id" | "coordinates">;

type AddBrandResponse = {
  brand: Brand;
};

export const addBrandAPI = async (
  values: AddBrandRequest,
): Promise<AddBrandResponse> => {

  const payload: AddBrandRequest = {
  name: values.name,
  owner_email: values.owner_email,
  store_location: values.store_location,
  latitude: values.latitude,
  longitude: values.longitude
  };
  const { data } = await axiosInstance.post<AddBrandResponse>("/brand", payload);
  return data;
};
