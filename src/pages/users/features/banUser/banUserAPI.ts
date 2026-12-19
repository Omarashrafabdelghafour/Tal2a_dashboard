import axiosInstance from "@/lib/axios";

export type BanUserVars = {
  userId: string;
  blocked: boolean;
};

type BanUserRequest = {
  blocked: boolean;
};

export type BanUserResponse = { user: { _id: string; blocked: boolean } };

export const banUserAPI = async ({
  userId,
  blocked,
}: BanUserVars): Promise<BanUserResponse> => {
  const encodedId = encodeURIComponent(userId);
  const endpoint = blocked
    ? `/admin-dashboard/users/${encodedId}/ban`
    : `/admin-dashboard/users/${encodedId}`;

  const payload: BanUserRequest = { blocked };

  const { data } = await axiosInstance.patch<BanUserResponse>(endpoint, payload);
  return data;
};
