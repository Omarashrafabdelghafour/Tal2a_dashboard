import axiosInstance from "@/lib/axios";
import type { Driver } from "../types";

type DriverDetailsResponse = {
  statusCode: number;
  message: string;
  body: Driver | { driver: Driver };
};

export const getDriverByIdAPI = async (
  driverId: string,
  signal?: AbortSignal,
): Promise<Driver> => {
  const { data } = await axiosInstance.get<DriverDetailsResponse>(
    `/admin-dashboard/drivers/${encodeURIComponent(driverId)}`,
    { signal },
  );
  return "driver" in data.body ? data.body.driver : data.body;
};
