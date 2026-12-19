import { z } from "zod";

export const BAN_CONFIRM_WORD = "BAN";

export const banUserSchema = z.object({
  confirmation: z
    .string()
    .refine((v) => v.trim() === BAN_CONFIRM_WORD, `Type ${BAN_CONFIRM_WORD} to confirm`),
});

export type BanUserFormValues = z.infer<typeof banUserSchema>;