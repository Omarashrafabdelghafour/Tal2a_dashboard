import axios from "axios";

export const inputClass =
  "h-11 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20 disabled:bg-gray-50 aria-[invalid=true]:border-red-500";

  export const AVATAR_COLORS = [
  "bg-indigo-100 text-indigo-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-sky-100 text-sky-700",
  "bg-rose-100 text-rose-700",
  "bg-violet-100 text-violet-700",
];

export const colorFor = (key: string) =>
  AVATAR_COLORS[
    [...key].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) %
      AVATAR_COLORS.length
  ];

export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/[\s_.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "?";

export const shortId = (id: string) => `#${id.slice(-6).toUpperCase()}`;

export function getAddUserErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "Can't reach the server. Check your connection.";
    if (error.response.status === 403) return "You don't have permission to add users.";
    const message = error.response.data?.message;
    if (typeof message === "string") return message;
  }
  return "Something went wrong. Please try again.";
}

export function getBanUserErrorMessage(error: unknown, blocked = true): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "Can't reach the server. Check your connection.";
    switch (error.response.status) {
      case 403:
        return blocked
          ? "You don't have permission to ban users."
          : "You don't have permission to remove bans.";
      case 404:
        return "This user no longer exists.";
      case 409:
        return blocked
          ? "This user is already banned."
          : "This user is already active.";
    }
    const message = error.response.data?.message;
    if (typeof message === "string") return message;
  }
  return "Something went wrong. Please try again.";
}