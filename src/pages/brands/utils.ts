import axios from "axios";

export function getDeleteBrandErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "Can't reach the server. Check your connection.";
    switch (error.response.status) {
      case 403: return "You don't have permission to delete brands.";
      case 404: return "This brand no longer exists.";
      case 409: return "This brand can't be deleted because it is in use.";
    }
    const message = error.response.data?.message; // adjust to your backend's error shape
    if (typeof message === "string") return message;
  }
  return "Something went wrong. Please try again.";
}