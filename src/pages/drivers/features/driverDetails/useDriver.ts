import { useQuery } from "@tanstack/react-query";
import { driversKeys } from "../driversKeys";
import { getDriverByIdAPI } from "./getDriverByIdAPI";

export const useDriver = (driverId: string | undefined) =>
  useQuery({
    queryKey: driversKeys.detail(driverId ?? ""),
    queryFn: ({ signal }) => getDriverByIdAPI(driverId!, signal),
    enabled: Boolean(driverId),
  });
