import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/ui/shared/FormField";
import {
  BAN_CONFIRM_WORD,
  banUserSchema,
  type BanUserFormValues,
} from "../banUser/banUserSchema";
import { inputClass } from "../utils";
import { CustomButton } from "@/components/ui/shared/CustomBtn";
import { useWatch } from "react-hook-form";

type Props = {
  onSubmit: (values: BanUserFormValues) => void;
  onCancel: () => void;
  isPending: boolean;
  serverError: string | null;
};

export function BanUserForm({
  onSubmit,
  onCancel,
  isPending,
  serverError,
}: Props) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BanUserFormValues>({
    resolver: zodResolver(banUserSchema),
    defaultValues: {
      confirmation: "",
    },
  });

  const confirmation = useWatch({
    control,
    name: "confirmation",
  });
  
  // The Ban button stays disabled until the admin types BAN
  const confirmed = confirmation?.trim() === BAN_CONFIRM_WORD;


  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5"
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      <FormField
        label={
          <>
            Type <strong>{BAN_CONFIRM_WORD}</strong> to confirm
          </>
        }
        htmlFor="ban-confirmation"
        error={errors.confirmation?.message}
      >
        <input
          id="ban-confirmation"
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder={BAN_CONFIRM_WORD}
          disabled={isPending}
          aria-invalid={!!errors.confirmation}
          aria-describedby={
            errors.confirmation ? "ban-confirmation-error" : undefined
          }
          className={inputClass}
          {...register("confirmation")}
        />
      </FormField>

      <div className="flex justify-end gap-3 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="h-11 rounded-xl border border-gray-200 bg-white px-5 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 disabled:opacity-60"
        >
          Cancel
        </button>
        <CustomButton
          type="submit"
          title="Ban user"
          color="red"
          loading={isPending}
          disabled={!confirmed}
        />
      </div>
    </form>
  );
}
