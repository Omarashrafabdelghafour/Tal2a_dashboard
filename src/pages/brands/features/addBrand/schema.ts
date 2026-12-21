import { z } from "zod";

export const addBrandSchema = z.object({
  name: z.string().min(1),
  owner_email: z.string().email(),
  store_location: z.string().min(1),

  brand_url_location: z.string().url(),

 latitude: z.number().min(-90).max(90),
longitude: z.number().min(-180).max(180),
});

export type AddBrandFormValues = z.infer<typeof addBrandSchema>;