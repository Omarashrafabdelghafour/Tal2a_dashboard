import type { User } from "../types";
import { ContactCell } from "../../../../components/ui/shared/table/ContactCell";
import { RoleBadge } from "../../../../components/ui/shared/table/RoleBadge";
import { UserCell } from "../../../../components/ui/shared/table/UserCell";
import { UserStatusBadge } from "../../../../components/ui/shared/UserStatusBadge";

export type Column = {
  id: string;
  header: string;
  cell: (user: User) => React.ReactNode;
};

export const columns: Column[] = [
  { id: "user", header: "User", cell: (u) => <UserCell user={u} /> },
  { id: "contact", header: "Contact", cell: (u) => <ContactCell user={u} /> },
  { id: "address", header: "Address", cell: (u) => <span className="text-gray-900">{u.address || "—"}</span> },
  { id: "gender", header: "Gender", cell: (u) => <span className="capitalize text-gray-900">{u.gender || "—"}</span> },
  { id: "role", header: "Role", cell: (u) => <RoleBadge role={u.role} /> },
  { id: "status", header: "Status", cell: (u) => <UserStatusBadge blocked={u.blocked} /> },
];