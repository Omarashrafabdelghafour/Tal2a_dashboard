export type ReviewUser = {
  _id?: string;
  email?: string;
  username?: string;
};

export type Review = {
  _id: string;
  order: string | { _id?: string; id?: string } | null;
  user: ReviewUser | string | null;
  brand: string;
  rate: number;
  comment: string;
  createdAt: string;
  updatedAt?: string;
};

export type ReviewsQuery = {
  brand: string;
  page: number;
  limit: number;
};

export type ReviewsList = {
  reviews: Review[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type ReviewsResponse = {
  statusCode: number;
  message: string;
  body: ReviewsList | Review[] | null;
};

export type ReviewByIdResponse =
  | {
      statusCode: number;
      message: string;
      body: Review;
    }
  | Review;
