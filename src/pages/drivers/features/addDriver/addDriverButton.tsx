import { Plus } from "lucide-react";
import { CustomButton } from "@/components/ui/shared/CustomBtn";
import { useToggleModal } from "@/hooks/useToggleModal";
import { AddDriverModal } from "./AddDriverModal";

export function AddDriverButton() {
  const modal = useToggleModal();

  return (
    <>
      <CustomButton title="Add driver" icon={Plus} onClick={modal.open} />
      <AddDriverModal open={modal.isOpen} onClose={modal.close} />
    </>
  );
}
