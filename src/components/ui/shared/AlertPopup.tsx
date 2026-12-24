import { useEffect } from "react";
import { AlertCircle, X } from "lucide-react";
import { useAlertStore } from "@/lib/alertStore";

export function AlertPopup() {
  const isOpen = useAlertStore((s) => s.isOpen);
  const title = useAlertStore((s) => s.title);
  const message = useAlertStore((s) => s.message);
  const actionLabel = useAlertStore((s) => s.actionLabel);
  const onAction = useAlertStore((s) => s.onAction);
  const clearAlert = useAlertStore((s) => s.clearAlert);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") clearAlert();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, clearAlert]);

  if (!isOpen) return null;

  return (
    <div
      role="alertdialog"
      aria-live="assertive"
      aria-label={title}
      className="fixed top-5 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 overflow-hidden rounded-2xl border border-red-200 bg-white shadow-xl"
    >
      <div className="flex items-start gap-3.5 p-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertCircle className="size-5" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-gray-600">
            {message}
          </p>

          {actionLabel && onAction && (
            <button
              type="button"
              onClick={() => {
                clearAlert();
                onAction();
              }}
              className="mt-2.5 inline-flex cursor-pointer items-center rounded-lg border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
            >
              {actionLabel}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={clearAlert}
          aria-label="Dismiss alert message"
          className="shrink-0 cursor-pointer rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
