import type { LucideIcon } from "lucide-react";

type Props = {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: LucideIcon;
  tone?: "default" | "warning"; // warning = tinted card (e.g. pending orders)
};

export function StatCard({ label, value, hint, icon: Icon, tone = "default" }: Props) {
  const tinted = tone === "warning";

  return (
    <div
      className={`rounded-2xl border p-5 ${
        tinted ? "border-amber-200 bg-amber-50/60" : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={`text-sm ${tinted ? "text-amber-700" : "text-gray-500"}`}>{label}</p>
        {Icon && <Icon size={16} aria-hidden="true" className={tinted ? "text-amber-600" : "text-gray-400"} />}
      </div>
      <p className="mt-2 text-3xl font-bold tabular-nums text-gray-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </div>
  );
}