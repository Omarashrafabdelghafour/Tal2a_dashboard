
import { Ban } from "lucide-react";
import { Modal } from "@/components/ui/shared/Modal";
import type { BanUserFormValues } from "../banUser/banUserSchema";
import { useBanUser } from "../banUser/useBanUser";
import { getBanUserErrorMessage } from "../utils";
import { BanUserForm } from "./BanUserForm";

type Props = {
  open: boolean;
  onClose: () => void;
  user: { id: string; name: string };
};

export function BanUserModal({ open, onClose, user }: Props) {
  const { mutate, isPending, error, reset } = useBanUser();

  // Clear the mutation (and its error) whenever the modal closes
  const close = () => {
    reset();
    onClose();
  };

  const handleSubmit = (values: BanUserFormValues) => {
    mutate({ userId: user.id, values }, { onSuccess: close });
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={`Ban ${user.name}?`}
      description="This closes the account for good. For anything temporary, use Suspend."
      icon={
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600"
        >
          <Ban size={22} />
        </span>
      }
    >
      <BanUserForm
        onSubmit={handleSubmit}
        onCancel={close}
        isPending={isPending}
        serverError={error ? getBanUserErrorMessage(error) : null}
      />
    </Modal>
  );
}