import { useQuery } from "@tanstack/react-query";
import { driversKeys } from "../driversKeys";
import { getDriverCountsAPI } from "./getDriverCountsAPI";

export const useDriverCounts = () =>
  useQuery({
    queryKey: driversKeys.counts(),
    queryFn: ({ signal }) => getDriverCountsAPI(signal),
    staleTime: 30_000,
  });
