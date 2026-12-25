import { Modal } from "@/components/ui/shared/Modal";
import { AddDriverForm } from "./AddDriverForm";

type Props = { open: boolean; onClose: () => void };

export function AddDriverModal({ open, onClose }: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a driver"
      description="Create a driver account. They sign in with this email and password."
    >
      {/* Modal renders nothing when closed, so the form resets on each open */}
      <AddDriverForm onSuccess={onClose} onCancel={onClose} />
    </Modal>
  );
}
