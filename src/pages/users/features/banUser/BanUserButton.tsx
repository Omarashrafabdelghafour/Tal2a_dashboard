import { useState } from "react";
import { useParams } from "react-router";
import { Ban, ShieldCheck } from "lucide-react";
import { BanUserModal } from "./BanUserModal";
import { CustomButton } from "@/components/ui/shared/CustomBtn";

export function BanUserButton({
  user,
  mode = "ban",
  label,
}: {
  user: { id: string; name: string };
  mode?: "ban" | "unban";
  label?: string;
}) {
  const [open, setOpen] = useState(false);

  const { id: routeUserId } = useParams();
  const targetUserId = user.id || routeUserId;
  const isBan = mode === "ban";

  return (
    <>
      <CustomButton
        title={label ?? (isBan ? "Ban" : "Remove Ban")}
        icon={isBan ? Ban : ShieldCheck}
        color={isBan ? "red" : "green"}
        className="h-9"
        onClick={() => setOpen(true)}
      />

      {targetUserId && (
        <BanUserModal
          open={open}
          onClose={() => setOpen(false)}
          mode={mode}
          user={{ ...user, id: targetUserId }}
        />
      )}
    </>
  );
}
