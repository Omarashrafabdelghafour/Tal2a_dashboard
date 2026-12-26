const STATUS_STYLES: Record<string, { pill: string; dot: string }> = {
  available: {
    pill: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  online: {
    pill: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  busy: {
    pill: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  offline: {
    pill: "bg-gray-100 text-gray-600",
    dot: "bg-gray-400",
  },
  suspended: {
    pill: "bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
};

export function DriverStatusBadge({ status }: { status: string }) {
  const normalized = status?.toLowerCase() ?? "offline";
  const style = STATUS_STYLES[normalized] ?? STATUS_STYLES.offline;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium capitalize ${style.pill}`}
    >
      <span aria-hidden="true" className={`size-1.5 rounded-full ${style.dot}`} />
      {status || "offline"}
    </span>
  );
}
