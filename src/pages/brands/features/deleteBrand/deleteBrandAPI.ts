import axiosInstance from "@/lib/axios";

export type DeleteBrandResponse = {
  statusCode: number;
  message: string;
  body?: null;
};

export const deleteBrandAPI = async (brandId: string): Promise<DeleteBrandResponse> => {
  const { data } = await axiosInstance.delete<DeleteBrandResponse>(
    `/brand/${encodeURIComponent(brandId)}`
  );
  return data;
};