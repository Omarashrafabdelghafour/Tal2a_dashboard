const ROLE_STYLES: Record<string, string> = {
  admin: "bg-violet-50 text-violet-700",
  driver: "bg-amber-50 text-amber-700",
  store_owner: "bg-sky-50 text-sky-700",
  user: "bg-gray-100 text-gray-600",
};

export function RoleBadge({ role }: { role: string }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
        ROLE_STYLES[role] ?? "bg-sky-50 text-sky-700"
      }`}
    >
      {role.replace("_", " ")}
    </span>
  );
}
