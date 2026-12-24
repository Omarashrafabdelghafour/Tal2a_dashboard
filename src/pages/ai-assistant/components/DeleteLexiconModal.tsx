import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { CustomButton } from "@/components/ui/shared/CustomBtn";
import { Modal } from "@/components/ui/shared/Modal";
import { useAlertStore } from "@/lib/alertStore";
import { deleteChatLexiconAPI } from "../aiAssistantAPI";
import type { LexiconEntry } from "../types";

type DeleteLexiconModalProps = {
  entry: LexiconEntry | null;
  onClose: () => void;
};

export function DeleteLexiconModal({
  entry,
  onClose,
}: DeleteLexiconModalProps) {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: deleteChatLexiconAPI,
    onSuccess: () => {
      toast.success("Lexicon entry deleted successfully!");
      void queryClient.invalidateQueries({
        queryKey: ["ai-assistant", "lexicon"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["ai-assistant", "options"],
      });
      onClose();
    },
    onError: (error) => {
      let message = "Failed to delete lexicon entry.";
      if (axios.isAxiosError(error)) {
        const apiMsg = (
          error.response?.data as { message?: unknown } | undefined
        )?.message;
        if (typeof apiMsg === "string") message = apiMsg;
      }
      useAlertStore.getState().showAlert({ message });
    },
  });

  return (
    <Modal
      open={Boolean(entry)}
      onClose={onClose}
      title={`Delete ${entry?.key ?? "entry"}?`}
      description="This permanently removes this lexicon entry from Tal2a AI. This cannot be undone."
    >
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          className="h-10 cursor-pointer rounded-lg border border-gray-200 bg-white px-5 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50 disabled:opacity-60"
        >
          Cancel
        </button>
        <CustomButton
          title="Delete entry"
          icon={Trash2}
          color="red"
          loading={isPending}
          onClick={() => {
            if (entry) mutate(entry._id);
          }}
        />
      </div>
    </Modal>
  );
}
