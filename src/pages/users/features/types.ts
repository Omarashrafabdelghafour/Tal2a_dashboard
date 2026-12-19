export type User = {
  _id: string; 
  email: string;
  username: string;
  role: string;
  phoneNumber: string; // e.g. "+201234567891"
  address: string;
  gender: string;
  image_url: string | null;
  blocked: boolean;
};

export type UsersQuery = {
  page: number;
  limit: number;
  role?: string;
  search?: string;
  blocked?: boolean;
};

export type UsersListResponse = {
  body: {
    page: number;
    total: number;
    totalPages: number;
    users: User[];
  }
};

export type UserDetailsResponse = {
  statusCode: number;
  message: string;
  body: User;
};