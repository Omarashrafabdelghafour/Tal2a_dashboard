import { z } from "zod";

// Your sample uses a local number: 01234567890 (11 digits, starting 010/011/012/015)
const EGYPT_MOBILE = /^01[0125]\d{8}$/;

export const addDriverSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .refine((v) => EGYPT_MOBILE.test(v.replace(/\s/g, "")), "Enter a valid Egyptian mobile (e.g. 01012345678)"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  vehicle_number: z.string().trim().min(1, "Vehicle number is required"),
  gps_url: z.string().optional(),
  latitude: z
    .number({ error: "Latitude could not be extracted" })
    .refine(Number.isFinite, "Latitude could not be extracted")
    .refine((v) => v >= -90 && v <= 90, "Latitude must be between -90 and 90"),
  longitude: z
    .number({ error: "Longitude could not be extracted" })
    .refine(Number.isFinite, "Longitude could not be extracted")
    .refine((v) => v >= -180 && v <= 180, "Longitude must be between -180 and 180"),
});

export type AddDriverFormValues = z.infer<typeof addDriverSchema>;