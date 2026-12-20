import axiosInstance from "@/lib/axios";

export type TotalCounts = {
  totalUsers: number;
  totalProducts: number;
  totalBlockedUsers: number;
  totalUnblockedUsers: number;
};

export type TotalCountsResponse = {
  statusCode: number;
  message: string;
  body: TotalCounts;
};

export const getTotalCountsAPI = async (
  signal?: AbortSignal,
): Promise<TotalCounts> => {
  const { data } = await axiosInstance.get<TotalCountsResponse>(
    "/admin-dashboard/stats/total-counts",
    { signal },
  );
  return data.body;
};
