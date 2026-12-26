import axiosInstance from "@/lib/axios";
import type { Driver, DriversList, DriversQuery } from "../types";

function extractDriversArray(body: unknown): Driver[] {
  if (Array.isArray(body)) return body;
  if (!body || typeof body !== "object") return [];

  const obj = body as Record<string, unknown>;
  for (const key of ["drivers", "data", "items", "docs", "results"]) {
    if (Array.isArray(obj[key])) {
      return obj[key] as Driver[];
    }
  }

  for (const value of Object.values(obj)) {
    if (Array.isArray(value)) {
      return value as Driver[];
    }
  }

  if ("_id" in obj) {
    return [obj as Driver];
  }

  return [];
}

function extractTotal(raw: unknown, body: unknown): number | undefined {
  for (const source of [body, raw]) {
    if (!source || typeof source !== "object") continue;
    const obj = source as Record<string, unknown>;

    for (const key of ["total", "totalCount", "totalDocs", "count"]) {
      if (typeof obj[key] === "number") return obj[key];
    }

    for (const nestedKey of ["meta", "pagination"]) {
      const nested = obj[nestedKey];
      if (nested && typeof nested === "object") {
        const nestedObj = nested as Record<string, unknown>;
        if (typeof nestedObj.total === "number") return nestedObj.total;
        if (typeof nestedObj.totalCount === "number") {
          return nestedObj.totalCount;
        }
      }
    }
  }

  return undefined;
}

export const getAllDriversAPI = async (
  { page, limit, search, status }: DriversQuery,
  signal?: AbortSignal,
): Promise<DriversList> => {
  const trimmedSearch = search?.trim();
  const trimmedStatus = status?.trim();

  const endpoint = trimmedSearch
    ? "/admin-dashboard/drivers/search"
    : "/driver/get_all_drivers";

  const { data } = await axiosInstance.get<unknown>(endpoint, {
    params: {
      page,
      limit,
      search: trimmedSearch || undefined,
      status: trimmedStatus || undefined,
    },
    signal,
  });

  const root =
    data && typeof data === "object" ? (data as Record<string, unknown>) : {};
  const body = "body" in root ? root.body : data;

  const allDrivers = extractDriversArray(body);
  const serverTotal = extractTotal(data, body);

  const filteredDrivers = trimmedStatus
    ? allDrivers.filter(
        (d) => d.status?.toLowerCase() === trimmedStatus.toLowerCase(),
      )
    : allDrivers;

  const total = serverTotal ?? filteredDrivers.length;
  const pageItems =
    filteredDrivers.length > limit
      ? filteredDrivers.slice((page - 1) * limit, page * limit)
      : filteredDrivers;

  return {
    drivers: pageItems,
    total,
  };
};
