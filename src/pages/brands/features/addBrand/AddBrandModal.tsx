import { Modal } from "@/components/ui/shared/Modal";
import { AddBrandForm } from "./AddBrandForm";

type Props = { open: boolean; onClose: () => void };

export function AddBrandModal({ open, onClose }: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a Brand"
      description="Add a store brand and extract its coordinates from a Google Maps URL."
    >
      {/* Modal renders nothing when closed, so the form (and its state) resets on each open */}
      <AddBrandForm onSuccess={onClose} />
    </Modal>
  );
}
