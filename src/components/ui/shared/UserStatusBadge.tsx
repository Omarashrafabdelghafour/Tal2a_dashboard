export function UserStatusBadge({ blocked }: { blocked: boolean }) {
  const s = blocked
    ? { label: "Blocked", pill: "bg-red-50 text-red-700", dot: "bg-red-500" }
    : { label: "Active", pill: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" };

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${s.pill}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}