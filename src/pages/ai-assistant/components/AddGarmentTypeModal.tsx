import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";

import { CustomButton } from "@/components/ui/shared/CustomBtn";
import { FormField } from "@/components/ui/shared/FormField";
import { Modal } from "@/components/ui/shared/Modal";
import { useAlertStore } from "@/lib/alertStore";
import { inputClass } from "@/lib/utils";
import { createGarmentTypeAPI } from "../aiAssistantAPI";

type AddGarmentTypeModalProps = {
  open: boolean;
  onClose: () => void;
  availableSizeCategories: string[];
};

const CUSTOM_CATEGORY_VALUE = "__custom__";

function getGarmentTypeErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "Can't reach the server. Check your connection.";
    const message = (error.response.data as { message?: unknown } | undefined)
      ?.message;
    if (typeof message === "string") return message;
    if (Array.isArray(message) && typeof message[0] === "string") {
      return message[0];
    }
  }
  return "Failed to add garment type. Please try again.";
}

function AddGarmentTypeForm({
  availableSizeCategories,
  onClose,
}: {
  availableSizeCategories: string[];
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const categoryOptions =
    availableSizeCategories.length > 0 ? availableSizeCategories : ["letter"];

  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState(categoryOptions[0]);
  const [customCategory, setCustomCategory] = useState("");
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(true);

  const { mutate, isPending } = useMutation({
    mutationFn: createGarmentTypeAPI,
    onSuccess: (created) => {
      toast.success(`"${created.name}" garment type added!`);
      void queryClient.invalidateQueries({
        queryKey: ["ai-assistant", "garment-types"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["ai-assistant", "options"],
      });
      onClose();
    },
    onError: (error) => {
      useAlertStore
        .getState()
        .showAlert({ message: getGarmentTypeErrorMessage(error) });
    },
  });

  const isCustom = selectedCategory === CUSTOM_CATEGORY_VALUE;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    useAlertStore.getState().clearAlert();

    const trimmedName = name.trim().toLowerCase();
    const resolvedCategory = isCustom
      ? customCategory.trim()
      : selectedCategory;

    let valid = true;
    if (!trimmedName) {
      setNameError("Garment type name is required (e.g. sneakers).");
      valid = false;
    }
    if (!resolvedCategory) {
      setCategoryError("Size category is required.");
      valid = false;
    }
    if (!valid) return;

    mutate({
      name: trimmedName,
      sizeCategory: resolvedCategory,
      isActive,
    });
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FormField
        label="Garment type name"
        htmlFor="garment-type-name"
        error={nameError ?? undefined}
      >
        <input
          id="garment-type-name"
          type="text"
          value={name}
          disabled={isPending}
          placeholder="e.g. sneakers"
          aria-invalid={!!nameError}
          onChange={(e) => {
            setName(e.target.value);
            if (nameError) setNameError(null);
          }}
          className={inputClass}
        />
        <p className="text-xs text-gray-500">
          Lowercase type name used by products and Tal2a AI matching.
        </p>
      </FormField>

      <FormField
        label="Size category"
        htmlFor="garment-size-category"
        error={categoryError ?? undefined}
      >
        <select
          id="garment-size-category"
          value={selectedCategory}
          disabled={isPending}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            if (categoryError) setCategoryError(null);
          }}
          className={inputClass}
        >
          {categoryOptions.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
          <option value={CUSTOM_CATEGORY_VALUE}>Custom...</option>
        </select>
      </FormField>

      {isCustom && (
        <FormField
          label="Custom size category"
          htmlFor="garment-custom-category"
        >
          <input
            id="garment-custom-category"
            type="text"
            value={customCategory}
            disabled={isPending}
            placeholder="e.g. numeric"
            onChange={(e) => {
              setCustomCategory(e.target.value);
              if (categoryError) setCategoryError(null);
            }}
            className={inputClass}
          />
        </FormField>
      )}

      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-800">
        <input
          type="checkbox"
          checked={isActive}
          disabled={isPending}
          onChange={(e) => setIsActive(e.target.checked)}
          className="size-4 accent-[#064E36]"
        />
        <span className="font-medium">Active</span>
        <span className="text-xs text-gray-500">
          (Available immediately for products & AI search)
        </span>
      </label>

      <div className="flex justify-end gap-3 pt-1">
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          className="h-10 cursor-pointer rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50 disabled:opacity-60"
        >
          Cancel
        </button>
        <CustomButton
          type="submit"
          title="Add garment type"
          color="green"
          loading={isPending}
        />
      </div>
    </form>
  );
}

export function AddGarmentTypeModal({
  open,
  onClose,
  availableSizeCategories,
}: AddGarmentTypeModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Garment Type"
      description="Create a new garment type for product classification and Tal2a AI search."
    >
      <AddGarmentTypeForm
        availableSizeCategories={availableSizeCategories}
        onClose={onClose}
      />
    </Modal>
  );
}
