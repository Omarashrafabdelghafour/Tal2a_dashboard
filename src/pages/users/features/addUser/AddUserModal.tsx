
import { Modal } from "@/components/ui/shared/Modal";
import { AddUserForm } from "./AddUserForm";

type Props = { open: boolean; onClose: () => void };

export function AddUserModal({ open, onClose }: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a user"
      description="For customers who order through support. They get an SMS to finish setting up."
    >
      {/* Modal renders nothing when closed, so the form (and its state) resets on each open */}
      <AddUserForm onSuccess={onClose} />
    </Modal>
  );
}