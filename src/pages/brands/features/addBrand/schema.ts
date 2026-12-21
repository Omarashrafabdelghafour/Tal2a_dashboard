import { z } from "zod";

export const addBrandSchema = z.object({
  name: z.string().trim().min(1, "Brand name is required"),
  owner_email: z.string().trim().email("Valid owner email is required"),
  store_location: z.string().trim().min(1, "Store address is required"),
  brand_url_location: z
    .string()
    .trim()
    .url("Enter a valid Google Maps URL"),
  latitude: z
    .number({ error: "Latitude could not be extracted" })
    .refine(Number.isFinite, "Latitude could not be extracted")
    .refine((v) => v >= -90 && v <= 90, "Latitude must be between -90 and 90"),
  longitude: z
    .number({ error: "Longitude could not be extracted" })
    .refine(Number.isFinite, "Longitude could not be extracted")
    .refine((v) => v >= -180 && v <= 180, "Longitude must be between -180 and 180"),
});

export type AddBrandFormValues = z.infer<typeof addBrandSchema>;
