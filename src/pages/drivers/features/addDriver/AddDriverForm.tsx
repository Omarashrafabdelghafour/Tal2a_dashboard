import { useState, type ChangeEvent } from "react";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import { FormField } from "@/components/ui/shared/FormField";
import { useAlertStore } from "@/lib/alertStore";
import { inputClass } from "@/lib/utils";
import {
  extractCoordinates,
  isShortGoogleMapsUrl,
} from "../../../../lib/extractCoordinates";
import { addDriverSchema, type AddDriverFormValues } from "./addDriverSchema";
import { useAddDriver } from "./useAddDriver";
import { getAddDriverErrorMessage } from "../utils";
import { CustomButton } from "@/components/ui/shared/CustomBtn";

type Props = { onSuccess: () => void; onCancel?: () => void };

export function AddDriverForm({ onSuccess, onCancel }: Props) {
  const { mutate, isPending } = useAddDriver();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    getValues,
    clearErrors,
    formState: { errors },
  } = useForm<AddDriverFormValues>({
    resolver: zodResolver(addDriverSchema),
  });

  const gpsUrlRegistration = register("gps_url");

  const applyCoordinatesFromUrl = (rawUrl: string) => {
    const trimmed = rawUrl.trim();

    if (!trimmed) {
      setValue("latitude", 0);
      setValue("longitude", 0);
      clearErrors(["gps_url", "latitude", "longitude"]);
      return;
    }

    const coordinates = extractCoordinates(trimmed);

    if (coordinates) {
      setValue("latitude", Number(coordinates.latitude), {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("longitude", Number(coordinates.longitude), {
        shouldValidate: true,
        shouldDirty: true,
      });

      clearErrors(["gps_url", "latitude", "longitude"]);
      return;
    }

    setValue("latitude", 0);
    setValue("longitude", 0);

    setError("gps_url", {
      type: "manual",
      message: isShortGoogleMapsUrl(trimmed)
        ? "Shortened Google Maps links don't contain coordinates. Open the link and paste the full URL from the address bar."
        : "Could not extract coordinates from this Google Maps URL.",
    });
  };

  const handleGpsUrlChange = (e: ChangeEvent<HTMLInputElement>) => {
    gpsUrlRegistration.onChange(e);
    applyCoordinatesFromUrl(e.target.value);
  };

  const onSubmit = (values: AddDriverFormValues) => {
    useAlertStore.getState().clearAlert();

    const { gps_url: _unusedUrl, ...payload } = values;
    void _unusedUrl;

    mutate(payload, {
      onSuccess: () => {
        toast.success(`${values.name} was added as a driver`);
        onSuccess();
      },
      onError: (error) => {
        if (axios.isAxiosError(error) && error.response?.status === 409) {
          setError("email", {
            type: "server",
            message: "A driver with this email or phone already exists",
          });
          return;
        }

        useAlertStore
          .getState()
          .showAlert({ message: getAddDriverErrorMessage(error) });
      },
    });
  };

  const onInvalid = () => {
    const currentUrl = getValues("gps_url")?.trim();

    if (currentUrl && !extractCoordinates(currentUrl)) {
      setError("gps_url", {
        type: "manual",
        message: isShortGoogleMapsUrl(currentUrl)
          ? "Shortened Google Maps links don't contain coordinates. Open the link and paste the full URL from the address bar."
          : "Could not extract coordinates from this Google Maps URL.",
      });
    }
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      className="flex flex-col gap-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Full name"
          htmlFor="driver-name"
          error={errors.name?.message}
        >
          <input
            id="driver-name"
            type="text"
            autoComplete="off"
            placeholder="e.g. Ahmed Ali"
            disabled={isPending}
            aria-invalid={!!errors.name}
            className={inputClass}
            {...register("name")}
          />
        </FormField>

        <FormField
          label="Phone"
          htmlFor="driver-phone"
          error={errors.phone?.message}
        >
          <input
            id="driver-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="off"
            placeholder="01012345678"
            disabled={isPending}
            aria-invalid={!!errors.phone}
            className={inputClass}
            {...register("phone")}
          />
        </FormField>

        <FormField
          label="Email"
          htmlFor="driver-email"
          error={errors.email?.message}
          className="sm:col-span-2"
        >
          <input
            id="driver-email"
            type="email"
            autoComplete="off"
            placeholder="driver@example.com"
            disabled={isPending}
            aria-invalid={!!errors.email}
            className={inputClass}
            {...register("email")}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="driver-password"
          error={errors.password?.message}
        >
          <div className="relative">
            <input
              id="driver-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              disabled={isPending}
              aria-invalid={!!errors.password}
              className={`${inputClass} pr-11`}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
            >
              {showPassword ? (
                <EyeOff size={16} aria-hidden="true" />
              ) : (
                <Eye size={16} aria-hidden="true" />
              )}
            </button>
          </div>
        </FormField>

        <FormField
          label="Vehicle number"
          htmlFor="driver-vehicle"
          error={errors.vehicle_number?.message}
        >
          <input
            id="driver-vehicle"
            type="text"
            autoComplete="off"
            placeholder="ABC1234"
            disabled={isPending}
            aria-invalid={!!errors.vehicle_number}
            className={inputClass}
            {...register("vehicle_number")}
          />
        </FormField>

        <FormField
          label="GPS URL"
          htmlFor="driver-gps-url"
          error={errors.gps_url?.message}
          className="sm:col-span-2"
        >
          <input
            id="driver-gps-url"
            type="url"
            placeholder="https://www.google.com/maps/place/.../@30.0444,31.2357"
            disabled={isPending}
            aria-invalid={!!errors.gps_url}
            className={inputClass}
            {...gpsUrlRegistration}
            onChange={handleGpsUrlChange}
          />
        </FormField>

        <FormField
          label="Latitude"
          htmlFor="driver-lat"
          error={errors.latitude?.message}
        >
          <input
            id="driver-lat"
            type="text"
            readOnly
            placeholder="Auto-filled from GPS URL"
            disabled={isPending}
            aria-invalid={!!errors.latitude}
            className={`${inputClass} bg-gray-50 text-gray-700 cursor-not-allowed`}
            {...register("latitude")}
          />
        </FormField>

        <FormField
          label="Longitude"
          htmlFor="driver-lng"
          error={errors.longitude?.message}
        >
          <input
            id="driver-lng"
            type="text"
            readOnly
            placeholder="Auto-filled from GPS URL"
            disabled={isPending}
            aria-invalid={!!errors.longitude}
            className={`${inputClass} bg-gray-50 text-gray-700 cursor-not-allowed`}
            {...register("longitude")}
          />
        </FormField>
      </div>

      <div className="flex justify-end gap-3 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="h-10 cursor-pointer rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50 disabled:opacity-60"
          >
            Cancel
          </button>
        )}
        <CustomButton
          type="submit"
          title="Add Driver"
          color="green"
          loading={isPending}
        />
      </div>
    </form>
  );
}
