import axiosInstance from "@/lib/axios";
import type { AddUserFormValues } from "./schema";
import type { User } from "../types";
import { formatEgyptPhone } from "@/lib/format";

type AddUserRequest = Omit<User, "_id">;

type AddUserResponse = {
  user: User;
};

export const addUserAPI = async (
  values: AddUserFormValues,
): Promise<AddUserResponse> => {
  const digits = formatEgyptPhone(values.phone);

  const payload: AddUserRequest = {
    username: values.username,
    gender: values.gender,
    phoneNumber: `+20${digits}`,
    email: values.email,
    address: values.address,
    image_url: values.image_url || null,
    role: "user",
    blocked: false,
  };
  const { data } = await axiosInstance.post<AddUserResponse>("/admin-dashboard/users", payload);
  return data;
};
