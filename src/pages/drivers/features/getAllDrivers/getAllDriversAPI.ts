import axiosInstance from "@/lib/axios";
import type {
  DriversList,
  DriversQuery,
  DriversResponse,
} from "../types";

export const getAllDriversAPI = async (
  { page, limit, search, status }: DriversQuery,
  signal?: AbortSignal,
): Promise<DriversList> => {
  const trimmedSearch = search?.trim();
  console.log(trimmedSearch)
  const endpoint = trimmedSearch
    ? "/admin-dashboard/drivers/search"
    : "/driver/get_all_drivers";

  const { data } = await axiosInstance.get<DriversResponse>(endpoint, {
    params: {
      page,
      limit,
      search: trimmedSearch || undefined,
      status: status || undefined,
    },
    signal,
  });
  console.log(data);

  const drivers = Array.isArray(data.body)
    ? data.body
    : data.body.data;

  const total = Array.isArray(data.body)
    ? drivers.length
    : data.body.pagination.total;

    console.log(drivers,"total"+total);
  return {
    drivers,
    total,
  };
};