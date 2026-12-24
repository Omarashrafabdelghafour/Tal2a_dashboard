import { useEffect } from "react";
import axios from "axios";
import { useAlertStore } from "@/lib/alertStore";
import { useUser } from "./useUser";
import { UserProfileHeader } from "./UserProfileHeader";

export function UserProfileHeaderContainer({ userId }: { userId: string }) {
  const { data: user, isPending, isError, error, refetch } = useUser(userId);
  const notFound = axios.isAxiosError(error) && error.response?.status === 404;

  useEffect(() => {
    if (!isPending && isError) {
      useAlertStore.getState().showAlert({
        message: notFound
          ? "This user doesn't exist."
          : "Couldn't load this user.",
        actionLabel: notFound ? undefined : "Try again",
        onAction: notFound ? undefined : () => void refetch(),
      });
    }
  }, [isPending, isError, notFound, refetch]);

  if (isPending) {
    return (
      <div aria-busy="true" className="flex items-center gap-5 rounded-2xl border border-gray-200 bg-white p-6">
        <div className="size-20 animate-pulse rounded-full bg-gray-100" />
        <div className="flex-1 space-y-3">
          <div className="h-7 w-56 animate-pulse rounded bg-gray-100" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded bg-gray-100" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center">
        {!notFound && (
          <button
            type="button"
            onClick={() => void refetch()}
            className="cursor-pointer rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Try again
          </button>
        )}
      </div>
    );
  }

  return <UserProfileHeader user={user} />;
}
