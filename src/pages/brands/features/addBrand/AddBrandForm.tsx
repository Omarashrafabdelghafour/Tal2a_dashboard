import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/ui/shared/FormField";
import { type AddBrandFormValues, addBrandSchema } from "./schema";
// import { getAddUserErrorMessage } from "../utils";
import { CustomButton } from "@/components/ui/shared/CustomBtn";
import { inputClass } from "../../../../lib/utils";
import { useAddBrand } from "./useAddBrand";
import { extractCoordinates } from "../extractCoordinates";

type Props = { onSuccess: () => void };

export function AddBrandForm({ onSuccess }: Props) {
  const { mutate, isPending } = useAddBrand();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    formState: { errors },
  } = useForm<AddBrandFormValues>({
  resolver: zodResolver(addBrandSchema),
  defaultValues: {
    latitude: NaN,
    longitude: NaN,
  },
});

  const mapsUrl = watch("brand_url_location");

useEffect(() => {
  if (!mapsUrl?.trim()) {
    setValue("latitude", NaN);
    setValue("longitude", NaN);
    return;
  }

  const coordinates = extractCoordinates(mapsUrl);

  if (coordinates) {
    setValue("latitude", coordinates.latitude, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("longitude", coordinates.longitude, {
      shouldValidate: true,
      shouldDirty: true,
    });
  } else {
    setValue("latitude", NaN);
    setValue("longitude", NaN);
  }
}, [mapsUrl, setValue]);

  const onSubmit = (values: AddBrandFormValues) => {
  setServerError(null);

  const { brand_url_location, ...payload } = values;

   console.log("Form values:", values);
  console.log("API Payload:", payload);

  mutate(payload, {
    onSuccess,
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
          label="name"
          htmlFor="username"
        >
          <input
            id="username"
            type="text"
            autoComplete="off"
            placeholder="e.g. Zara"
            disabled={isPending}
            className={inputClass}
            {...register("name")}
          />
        </FormField>

        <FormField
          label="Email"
          htmlFor="email"
        >
          <input
            id="email"
            type="email"
            autoComplete="off"
            placeholder="name@email.com"
            disabled={isPending}
            className={inputClass}
            {...register("owner_email")}
          />
        </FormField>

        <FormField
          label="Address"
          htmlFor="address"
        >
          <input
            id="address"
            type="text"
            autoComplete="street-address"
            placeholder="e.g. 123 Main St, Cairo"
            disabled={isPending}
            className={inputClass}
            {...register("store_location")}
          />
        </FormField>

        <FormField
          label="Google Maps URL"
          htmlFor="latitude"
        >
          <input
            id="google_maps_url"
            type="text"
            placeholder="https://www.google.com/maps/place/El+Shams+Sporting+Club/@30.1198414,31.3444637"
            disabled={isPending}
            className={inputClass}
            {...register("brand_url_location")}
          />
        </FormField>

        <FormField
          label="longitude"
          htmlFor="longitude"
        >
          <input
            id="longitude"
            type="number"
            readOnly
            placeholder="30.2345"
            disabled={isPending}
            className={inputClass}
            {...register("longitude", { valueAsNumber: true })}
          />
        </FormField>

        <FormField
          label="latitude"
          htmlFor="latitude"
        >
          <input
            id="latitude"
            type="number"
            readOnly
            placeholder="31.2474"
            disabled={isPending}
            className={inputClass}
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
