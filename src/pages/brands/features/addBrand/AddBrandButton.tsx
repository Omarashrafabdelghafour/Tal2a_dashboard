import { Plus } from "lucide-react";
import { CustomButton } from "../../../../components/ui/shared/CustomBtn";
import { useToggleModal } from "@/hooks/useToggleModal";
import { AddBrandModal } from "./AddBrandModal";

export function AddBrandButton() {
  const modal = useToggleModal();

  return (
    <>
      <CustomButton title="Add Brand" icon={Plus} onClick={modal.open} />
      <AddBrandModal open={modal.isOpen} onClose={modal.close} />
    </>
  );
}