import { z } from "zod";

export const BAN_CONFIRM_WORD = "BAN";
export const UNBAN_CONFIRM_WORD = "UNBAN";

export function createBanUserSchema(confirmWord: string) {
  return z.object({
    confirmation: z
      .string()
      .refine(
        (v) => v.trim() === confirmWord,
        `Type ${confirmWord} to confirm`
      ),
  });
}

export const banUserSchema = createBanUserSchema(BAN_CONFIRM_WORD);

export type BanUserFormValues = z.infer<typeof banUserSchema>;
