
import { Modal } from "@/components/ui/shared/Modal";
import { AddBrandForm } from "./AddBrandForm";

type Props = { open: boolean; onClose: () => void };

export function AddBrandModal({ open, onClose }: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a Brand"
      description="For customers who order through support. They get an SMS to finish setting up."
    >
      {/* Modal renders nothing when closed, so the form (and its state) resets on each open */}
      <AddBrandForm onSuccess={onClose} />
    </Modal>
  );
}