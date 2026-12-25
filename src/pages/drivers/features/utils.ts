import axios from "axios";

export function getAddDriverErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "Can't reach the server. Check your connection.";
    if (error.response.status === 403) return "You don't have permission to add drivers.";
    const message = error.response.data?.message; // adjust to your backend's error shape
    if (typeof message === "string") return message;
  }
  return "Something went wrong. Please try again.";
}