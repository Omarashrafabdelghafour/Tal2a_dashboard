import { Ban, ShieldCheck } from "lucide-react";
import { Modal } from "@/components/ui/shared/Modal";
import { useAlertStore } from "@/lib/alertStore";
import { BAN_CONFIRM_WORD, UNBAN_CONFIRM_WORD } from "./banUserSchema";
import { useBanUser } from "./useBanUser";
import { getBanUserErrorMessage } from "../utils";
import { BanUserForm } from "./BanUserForm";

type Props = {
  open: boolean;
  onClose: () => void;
  user: { id: string; name: string };
  mode?: "ban" | "unban";
};

export function BanUserModal({
  open,
  onClose,
  user,
  mode = "ban",
}: Props) {
  const { mutate, isPending, reset } = useBanUser();
  const isBan = mode === "ban";

  // Clear the mutation whenever the modal closes
  const close = () => {
    reset();
    onClose();
  };

  const handleSubmit = () => {
    useAlertStore.getState().clearAlert();
    mutate(
      { userId: user.id, blocked: isBan },
      {
        onSuccess: close,
        onError: (err) => {
          useAlertStore
            .getState()
            .showAlert({ message: getBanUserErrorMessage(err, isBan) });
        },
      },
    );
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={isBan ? `Ban ${user.name}?` : `Remove ban for ${user.name}?`}
      description={
        isBan
          ? "This closes the account for good. For anything temporary, use Suspend."
          : "This will restore access and mark the user as active."
      }
      icon={
        <span
          aria-hidden="true"
          className={`flex size-12 shrink-0 items-center justify-center rounded-full ${
            isBan
              ? "bg-red-50 text-red-600"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {isBan ? <Ban size={22} /> : <ShieldCheck size={22} />}
        </span>
      }
    >
      <BanUserForm
        key={mode}
        onSubmit={handleSubmit}
        onCancel={close}
        isPending={isPending}
        confirmWord={isBan ? BAN_CONFIRM_WORD : UNBAN_CONFIRM_WORD}
        submitTitle={isBan ? "Ban user" : "Remove Ban"}
        submitColor={isBan ? "red" : "green"}
      />
    </Modal>
  );
}
