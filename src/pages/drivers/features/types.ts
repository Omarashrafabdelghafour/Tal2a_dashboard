
export const DriverStatus = {
  OFFLINE: "offline",
  AVAILABLE: "available",
  BUSY: "busy",
  SUSPENDED: "suspended",
} as const;

export type DriverStatusValue =
  (typeof DriverStatus)[keyof typeof DriverStatus];

export type Driver = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  vehicle_number: string;
  status: DriverStatusValue | "online" | string;
  blocked: boolean;
  location?: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
};

export type DriverCounts = {
  total: number;
  available: number;
  offline: number;
  busy: number;
  suspended: number;
};

export type DriversList = {
  drivers: Driver[];
  total: number;
};

export type DriversPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type DriversResponse = {
  statusCode: number;
  message: string;
  body:
    | Driver
    | Driver[]
    | {
        data?: Driver[];
        drivers?: Driver[];
        total?: number;
        totalPages?: number;
        page?: number;
        pagination?: {
          total?: number;
          page?: number;
          limit?: number;
          totalPages?: number;
        };
      };
  total?: number;
};

export type DriversQuery = {
  page: number;
  limit: number;
  search?: string;
  status?: DriverStatusValue | "";
};
