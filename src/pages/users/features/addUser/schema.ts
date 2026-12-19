import { z } from "zod";

export const GENDERS = ["male", "female"] as const;

const EGYPT_MOBILE = /^0?1[0125]\d{8}$/;

export const addUserSchema = z.object({
  username: z.string().trim().min(2, "Full name is required"),

  phone: z
    .string()
    .trim()
    .min(1, "Phone is required")
    .refine(
      (v) => EGYPT_MOBILE.test(v.replace(/\s/g, "")),
      "Enter a valid Egyptian mobile number",
    ),

  email: z
    .string()
    .trim()
    .email("Enter a valid email address"),

  gender: z.enum(["male", "female"], {
    error: "Please select a gender",
  }),

  address: z.string().trim().min(1, "Address is required"),

  image_url: z.string().trim().url("Enter a valid image URL").or(z.literal("")),
});

export type AddUserFormValues = z.infer<typeof addUserSchema>;
