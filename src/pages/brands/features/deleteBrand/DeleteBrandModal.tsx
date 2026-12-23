import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { CustomButton } from "../../../../components/ui/shared/CustomBtn";
import { Modal } from "../../../../components/ui/shared/Modal";
import { useDeleteBrand } from "./useDeleteBrand";
import { getDeleteBrandErrorMessage } from "../../utils";

type Props = {
  open: boolean;
  onClose: () => void;
  brand: { _id: string; name: string };
};

export function DeleteBrandModal({ open, onClose, brand }: Props) {
  const { data,mutate, isPending } = useDeleteBrand();

  const handleDelete = () => {
    mutate(brand._id, {
      onSuccess: () => {
        toast.success(`${data?.message}`);
        onClose();
      },
      onError: (error: Error) => {
        toast.error(getDeleteBrandErrorMessage(error));
      },
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Delete ${brand.name}?`}
      description="This permanently removes the brand. This can't be undone."
      icon={
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600"
        >
          <Trash2 size={22} />
        </span>
      }
    >
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          className="h-10 rounded-lg border border-gray-200 bg-white px-5 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 disabled:opacity-60"
        >
          Cancel
        </button>
        <CustomButton
          title="Delete brand"
          icon={Trash2}
          color="red"
          loading={isPending}
          onClick={handleDelete}
        />
      </div>
    </Modal>
  );
}