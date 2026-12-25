import axiosInstance from "@/lib/axios";
import type { AddDriverFormValues } from "./addDriverSchema";

// Matches the request body you provided
type AddDriverRequest = {
  name: string;
  email: string;
  phone: string;
  password: string;
  vehicle_number: string;
  location: [number, number]; // [longitude, latitude]
};

export type AddDriverResponse = {
  statusCode: number;
  message: string;
  body?: unknown;
};

export const addDriverAPI = async (values: AddDriverFormValues): Promise<AddDriverResponse> => {
  const payload: AddDriverRequest = {
    name: values.name,
    email: values.email,
    phone: values.phone.replace(/\s/g, ""),
    password: values.password,
    vehicle_number: values.vehicle_number,
    location: [Number(values.longitude), Number(values.latitude)],
  };

  const { data } = await axiosInstance.post<AddDriverResponse>("/driver/create_driver", payload);
  return data;
};