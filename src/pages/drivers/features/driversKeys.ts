import type { DriversQuery } from "./types";

export const driversKeys = {
  all: ["drivers"] as const,

  counts: () => [...driversKeys.all, "counts"] as const,

  lists: () => [...driversKeys.all, "list"] as const,

  list: (query: DriversQuery) => [...driversKeys.lists(), query] as const,

  details: () => [...driversKeys.all, "detail"] as const,

  detail: (id: string) => [...driversKeys.details(), id] as const,
};
