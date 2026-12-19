import { Plus } from "lucide-react";
import { CustomButton } from "../../../../components/ui/shared/CustomBtn";
import { useToggleModal } from "@/hooks/useToggleModal";
import { AddUserModal } from "./AddUserModal";

export function AddUserButton() {
  const modal = useToggleModal();

  return (
    <>
      <CustomButton title="Add user" icon={Plus} onClick={modal.open} />
      <AddUserModal open={modal.isOpen} onClose={modal.close} />
    </>
  );
}