
import axiosInstance from "@/lib/axios";
import type {DriversResponse,DriversList, DriversQuery } from "../types";


export const getAllDriversAPI = async (
  { page, limit }: DriversQuery,
  signal?: AbortSignal,
): Promise<DriversList> => {
  const { data } = await axiosInstance.get<DriversResponse>("/driver/get_all_drivers", {
    params: {
      page,
      limit,
    },
    signal,
  });

  const drivers = data.body ?? [];

  return {
    drivers,
    total: drivers.length,
  };
};