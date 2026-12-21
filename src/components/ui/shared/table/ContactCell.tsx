import { formatEgyptPhone } from "@/lib/format";
import type { User } from "../../../../pages/users/features/types";

export function ContactCell({ user }: { user: Pick<User, "email" | "phoneNumber"> }) {
  return (
    <div>
      <p className="text-gray-900">{user.email}</p>
      <p className="text-xs text-gray-500">{formatEgyptPhone(user.phoneNumber)}</p>
    </div>
  );
}