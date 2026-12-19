import { useState } from "react";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown } from "lucide-react";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/ui/shared/FormField";
import { addUserSchema, GENDERS, type AddUserFormValues } from "./schema";
import { useAddUser } from "./useAddUser";
import { getAddUserErrorMessage } from "../utils";
import { CustomButton } from "@/components/ui/shared/CustomBtn";
import { inputClass } from "../utils";

type Props = { onSuccess: () => void };

export function AddUserForm({ onSuccess }: Props) {
  const { mutate, isPending } = useAddUser();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AddUserFormValues>({
    resolver: zodResolver(addUserSchema),
    defaultValues: {
      username: "",
      phone: "",
      email: "",
      gender: "male",
      address: "",
      image_url: "",
    },
  });

  const onSubmit = (values: AddUserFormValues) => {
    setServerError(null);
    mutate(values, {
      onSuccess,
      onError: (error) => {
        // Assumption: the backend answers 409 when the phone already exists
        if (axios.isAxiosError(error) && error.response?.status === 409) {
          setError("phone", {
            type: "server",
            message: "A user with this phone already exists",
          });
          return;
        }
        setServerError(getAddUserErrorMessage(error));
      },
    });
  };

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

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Full name"
          htmlFor="username"
          error={errors.username?.message}
        >
          <input
            id="username"
            type="text"
            autoComplete="off"
            placeholder="e.g. Salma Ibrahim"
            disabled={isPending}
            aria-invalid={!!errors.username}
            className={inputClass}
            {...register("username")}
          />
        </FormField>

        <FormField
          label="Gender"
          htmlFor="gender"
          error={errors.gender?.message}
        >
          <div className="relative">
            <select
              id="gender"
              disabled={isPending}
              aria-invalid={!!errors.gender}
              className={`${inputClass} appearance-none pr-10 invalid:text-gray-400`}
              {...register("gender")}
            >
              {GENDERS.map((gender) => (
                <option key={gender} value={gender}>
                  {gender.charAt(0).toUpperCase() + gender.slice(1)}
                </option>
              ))}
            </select>

            <ChevronDown
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500"
            />
          </div>
        </FormField>

        <FormField label="Phone" htmlFor="phone" error={errors.phone?.message}>
          <div className="flex">
            <span className="inline-flex h-11 items-center rounded-l-xl border border-r-0 border-gray-200 bg-white px-3.5 text-sm text-gray-900">
              +20
            </span>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="off"
              placeholder="10 1234 5678"
              disabled={isPending}
              aria-invalid={!!errors.phone}
              className={`${inputClass} rounded-l-none`}
              {...register("phone")}
            />
          </div>
        </FormField>

        <FormField
          label="Email"
          htmlFor="email"
          error={errors.email?.message}
        >
          <input
            id="email"
            type="email"
            autoComplete="off"
            placeholder="name@email.com"
            disabled={isPending}
            aria-invalid={!!errors.email}
            className={inputClass}
            {...register("email")}
          />
        </FormField>

        <FormField
          label="Address"
          htmlFor="address"
          error={errors.address?.message}
        >
          <input
            id="address"
            type="text"
            autoComplete="street-address"
            placeholder="e.g. 123 Main St, Cairo"
            disabled={isPending}
            aria-invalid={!!errors.address}
            className={inputClass}
            {...register("address")}
          />
        </FormField>

        <FormField
          label="Image URL"
          htmlFor="image_url"
          error={errors.image_url?.message}
        >
          <input
            id="image_url"
            type="url"
            autoComplete="url"
            placeholder="https://example.com/avatar.png"
            disabled={isPending}
            aria-invalid={!!errors.image_url}
            className={inputClass}
            {...register("image_url")}
          />
        </FormField>
      </div>

      <div className="flex justify-end pt-1">
        <CustomButton
          type="submit"
          title="Add user"
          color="green"
          loading={isPending}
        />
      </div>
    </form>
  );
}
