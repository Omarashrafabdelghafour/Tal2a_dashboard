import axiosInstance from "@/lib/axios";
import type {
  Driver,
  DriversList,
  DriversQuery,
  DriversResponse,
} from "../types";

export const getAllDriversAPI = async (
  { page, limit, search, status }: DriversQuery,
  signal?: AbortSignal,
): Promise<DriversList> => {
  const trimmedSearch = search?.trim();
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

  const body = data.body;
  let drivers: Driver[] = [];
  let total = 0;

  if (Array.isArray(body)) {
    drivers = body;
    total = body.length;
  } else if (body && typeof body === "object") {
    if ("data" in body && Array.isArray(body.data)) {
      drivers = body.data;
      total = body.pagination?.total ?? body.total ?? drivers.length;
    } else if ("drivers" in body && Array.isArray(body.drivers)) {
      drivers = body.drivers;
      total = body.pagination?.total ?? body.total ?? drivers.length;
    } else if ("_id" in body) {
      drivers = [body as Driver];
      total = 1;
    }
  }

  return {
    drivers,
    total,
  };
};
