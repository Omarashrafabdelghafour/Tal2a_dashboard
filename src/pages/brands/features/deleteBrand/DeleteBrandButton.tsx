import { Trash2 } from "lucide-react";
import type { Brand } from "../types";
import { DeleteBrandModal } from "./DeleteBrandModal";
import { CustomButton } from "@/components/ui/shared/CustomBtn";
import { useState } from "react";

export function DeleteBrandButton({ brand }: { brand: Pick<Brand, "_id" | "name"> }) {
const [open, setOpen] = useState(false);
  return (
    <>
      <CustomButton
        title={"Delete Brand"}
        icon={Trash2}
        color={"red"}
        className="h-9"
        onClick={() => setOpen(true)}
      />

      <DeleteBrandModal open={open} onClose={()=>setOpen(false)} brand={brand} />
    </>
  );
}