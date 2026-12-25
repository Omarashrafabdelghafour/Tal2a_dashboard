import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAllDriversAPI } from "./getAllDriversAPI";
import { driversKeys } from "../driversKeys";
import type { DriversQuery } from "../types";

export const useGetAllDrivers = (query: DriversQuery) =>
  useQuery({
    queryKey: driversKeys.list(query),
    queryFn: ({ signal }) => getAllDriversAPI(query, signal),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });