import { useState, type ChangeEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useForm } from "react-hook-form";

import { CustomButton } from "@/components/ui/shared/CustomBtn";
import { FormField } from "@/components/ui/shared/FormField";
import { inputClass } from "@/lib/utils";
import {
  extractCoordinates,
  isShortGoogleMapsUrl,
} from "../extractCoordinates";
import { addBrandSchema, type AddBrandFormValues } from "./schema";
import { useAddBrand } from "./useAddBrand";

type Props = { onSuccess: () => void };

function getAddBrandErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "Can't reach the server. Check your connection.";
    const message = (error.response.data as { message?: unknown } | undefined)?.message;
    if (typeof message === "string") return message;
  }
  return "Failed to add brand. Please try again.";
}

export function AddBrandForm({ onSuccess }: Props) {
  const { mutate, isPending } = useAddBrand();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    getValues,
    formState: { errors },
  } = useForm<AddBrandFormValues>({
    resolver: zodResolver(addBrandSchema),
    defaultValues: {
      name: "",
      owner_email: "",
      store_location: "",
      brand_url_location: "",
      latitude: NaN,
      longitude: NaN,
    },
  });

  const mapsUrlRegistration = register("brand_url_location");

  const applyCoordinatesFromUrl = (rawUrl: string) => {
    const trimmed = rawUrl.trim();

    if (!trimmed) {
      setValue("latitude", NaN);
      setValue("longitude", NaN);
      clearErrors(["brand_url_location", "latitude", "longitude"]);
      return;
    }

    const coordinates = extractCoordinates(trimmed);

    if (coordinates) {
      setValue("latitude", coordinates.latitude, {
        shouldValidate: true,
        shouldDirty: true,
      });
      setValue("longitude", coordinates.longitude, {
        shouldValidate: true,
        shouldDirty: true,
      });
      clearErrors("brand_url_location");
      return;
    }

    setValue("latitude", NaN);
    setValue("longitude", NaN);
    setError("brand_url_location", {
      type: "manual",
      message: isShortGoogleMapsUrl(trimmed)
        ? "Shortened Google Maps links don't contain coordinates. Open the link and paste the full URL from the address bar."
        : "Could not extract coordinates from this Google Maps URL.",
    });
  };

  const handleMapsUrlChange = (e: ChangeEvent<HTMLInputElement>) => {
    mapsUrlRegistration.onChange(e);
    applyCoordinatesFromUrl(e.target.value);
  };

  const onSubmit = (values: AddBrandFormValues) => {
    setServerError(null);
    const { brand_url_location: _unusedUrl, ...payload } = values;
    void _unusedUrl;

    mutate(payload, {
      onSuccess,
      onError: (error) => {
        setServerError(getAddBrandErrorMessage(error));
      },
    });
  };

  const onInvalid = () => {
    const currentUrl = getValues("brand_url_location")?.trim();
    if (currentUrl && !extractCoordinates(currentUrl)) {
      setError("brand_url_location", {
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
          label="Name"
          htmlFor="brand-name"
          error={errors.name?.message}
        >
          <input
            id="brand-name"
            type="text"
            autoComplete="off"
            placeholder="e.g. Zara"
            disabled={isPending}
            aria-invalid={!!errors.name}
            className={inputClass}
            {...register("name")}
          />
        </FormField>

        <FormField
          label="Email"
          htmlFor="brand-email"
          error={errors.owner_email?.message}
        >
          <input
            id="brand-email"
            type="email"
            autoComplete="off"
            placeholder="name@email.com"
            disabled={isPending}
            aria-invalid={!!errors.owner_email}
            className={inputClass}
            {...register("owner_email")}
          />
        </FormField>

        <FormField
          label="Address"
          htmlFor="brand-address"
          error={errors.store_location?.message}
        >
          <input
            id="brand-address"
            type="text"
            autoComplete="street-address"
            placeholder="e.g. 123 Main St, Cairo"
            disabled={isPending}
            aria-invalid={!!errors.store_location}
            className={inputClass}
            {...register("store_location")}
          />
        </FormField>

        <FormField
          label="Google Maps URL"
          htmlFor="google_maps_url"
          error={errors.brand_url_location?.message}
        >
          <input
            id="google_maps_url"
            type="url"
            placeholder="https://www.google.com/maps/place/.../@30.1198,31.3444"
            disabled={isPending}
            aria-invalid={!!errors.brand_url_location}
            className={inputClass}
            {...mapsUrlRegistration}
            onChange={handleMapsUrlChange}
          />
        </FormField>

        <FormField
          label="Longitude"
          htmlFor="longitude"
          error={errors.longitude?.message}
        >
          <input
            id="longitude"
            type="number"
            step="any"
            readOnly
            placeholder="Auto-filled (e.g. 31.3444)"
            disabled={isPending}
            aria-invalid={!!errors.longitude}
            className={`${inputClass} bg-gray-50 text-gray-700`}
            {...register("longitude", { valueAsNumber: true })}
          />
        </FormField>

        <FormField
          label="Latitude"
          htmlFor="latitude"
          error={errors.latitude?.message}
        >
          <input
            id="latitude"
            type="number"
            step="any"
            readOnly
            placeholder="Auto-filled (e.g. 30.1198)"
            disabled={isPending}
            aria-invalid={!!errors.latitude}
            className={`${inputClass} bg-gray-50 text-gray-700`}
            {...register("latitude", { valueAsNumber: true })}
          />
        </FormField>
      </div>

      <div className="flex justify-end pt-1">
        <CustomButton
          type="submit"
          title="Add brand"
          color="green"
          loading={isPending}
        />
      </div>
    </form>
  );
}
