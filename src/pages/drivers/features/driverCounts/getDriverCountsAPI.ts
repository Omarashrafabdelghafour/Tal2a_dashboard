import axiosInstance from "@/lib/axios";
import type { DriverCounts } from "../types";

type DriverCountsResponse = {
  statusCode: number;
  message: string;
  body: DriverCounts;
};

export const getDriverCountsAPI = async (
  signal?: AbortSignal,
): Promise<DriverCounts> => {
  const { data } = await axiosInstance.get<DriverCountsResponse>(
    "/admin-dashboard/drivers/counts",
    { signal },
  );
  return data.body;
};
