import { Loader2, type LucideIcon } from "lucide-react";

const COLORS = {
  green:  "bg-emerald-900 hover:bg-emerald-800 focus-visible:ring-emerald-800",
  red:    "bg-red-700 hover:bg-red-800 focus-visible:ring-red-700",
  orange: "bg-orange-700 hover:bg-orange-800 focus-visible:ring-orange-700",
  slate:  "bg-slate-900 hover:bg-slate-800 focus-visible:ring-slate-900",
} as const;

export type CustomButtonColor = keyof typeof COLORS;

type CustomButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "title"> & {
  title: string;
  icon?: LucideIcon;
  color?: CustomButtonColor;
  loading?: boolean; // shows a spinner and disables the button
};

export function CustomButton({
  title,
  icon: Icon,
  color = "green",
  loading = false,
  disabled,
  className = "",
  type = "button",
  ...props
}: CustomButtonProps) {
  
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${COLORS[color]} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon size={16} aria-hidden="true" />
      )}
      {title}
    </button>
  );
}