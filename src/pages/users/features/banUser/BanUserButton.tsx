import { useState } from "react";
import { useParams } from "react-router";
import { Ban, ShieldCheck } from "lucide-react";
import { BanUserModal } from "./BanUserModal";
import { CustomButton } from "@/components/ui/shared/CustomBtn";

export function BanUserButton({
  user,
  mode = "ban",
}: {
  user: { id: string; name: string };
  mode?: "ban" | "unban";
}) {
  const [open, setOpen] = useState(false);

  const { id: userId } = useParams();
  const isBan = mode === "ban";

  return (
    <>
      <CustomButton
        title={isBan ? "Ban" : "Remove Ban"}
        icon={isBan ? Ban : ShieldCheck}
        color={isBan ? "red" : "green"}
        className="h-9"
        onClick={() => setOpen(true)}
      />

      {userId && (
        <BanUserModal
          open={open}
          onClose={() => setOpen(false)}
          mode={mode}
          user={{ ...user, id: userId }}
        />
      )}
    </>
  );
}
