import { useState } from "react";
import { useParams } from "react-router";
import { Ban } from "lucide-react";
import { BanUserModal } from "./BanUserModal";
import { CustomButton } from "@/components/ui/shared/CustomBtn";

export function BanUserButton({
  user,
}: {
  user: { id: string; name: string };
}) {
  const [open, setOpen] = useState(false);

  const { id: userId } = useParams();

  return (
    <>
      <CustomButton
        title="Ban"
        icon={Ban}
        color="red"
        className="h-9"
        onClick={() => setOpen(true)}
      />

      {userId && (
        <BanUserModal
          open={open}
          onClose={() => setOpen(false)}
          user={{ ...user, id: userId }}
        />
      )}
    </>
  );
}
