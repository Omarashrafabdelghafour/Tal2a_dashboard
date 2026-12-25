export type Driver = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  vehicle_number: string;
  status: "online" | "offline";
  blocked: boolean;
  location: {
    type: "Point";
    coordinates: [number, number];
  };
  __v?: number;
};

export type DriversList = {
  drivers: Driver[];
  total: number;
};

export type DriversResponse = {
  statusCode: number;
  message: string;
  body: Driver[];
};


export type DriversQuery = {
  page: number;
  limit: number;
};