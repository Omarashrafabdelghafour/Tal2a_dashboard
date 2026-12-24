export type Coordinates = {
  type: "Point";
  coordinates: [number, number]; // [longitude, latitude]
};

export type Brand = {
  _id: string;
  name: string;
  owner_email: string;
  store_location: string;
  latitude: number | undefined;
  longitude: number | undefined;
  coordinates: Coordinates;
};

export type BrandsQuery={
  search?: string;
}

