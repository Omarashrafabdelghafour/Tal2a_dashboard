import { create } from "zustand";

export type AlertPopupOptions = {
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

type AlertState = {
  isOpen: boolean;
  title: string;
  message: string;
  actionLabel: string | null;
  onAction: (() => void) | null;
  showAlert: (options: AlertPopupOptions) => void;
  clearAlert: () => void;
};

export const useAlertStore = create<AlertState>((set) => ({
  isOpen: false,
  title: "Alert",
  message: "",
  actionLabel: null,
  onAction: null,

  showAlert: ({ title = "Alert", message, actionLabel, onAction }) =>
    set({
      isOpen: true,
      title,
      message,
      actionLabel: actionLabel ?? null,
      onAction: onAction ?? null,
    }),

  clearAlert: () =>
    set({
      isOpen: false,
      title: "Alert",
      message: "",
      actionLabel: null,
      onAction: null,
    }),
}));
