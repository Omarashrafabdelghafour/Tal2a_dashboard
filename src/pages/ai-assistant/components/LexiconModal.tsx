import { useState, type FormEvent, type KeyboardEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Info, Plus, Sparkles, X } from "lucide-react";
import toast from "react-hot-toast";

import { CustomButton } from "@/components/ui/shared/CustomBtn";
import { Modal } from "@/components/ui/shared/Modal";
import { useAlertStore } from "@/lib/alertStore";
import { inputClass } from "@/lib/utils";
import {
  createChatLexiconAPI,
  updateChatLexiconAPI,
} from "../aiAssistantAPI";
import type { LexiconEntry, LexiconType } from "../types";

type LexiconModalProps = {
  open: boolean;
  onClose: () => void;
  defaultType: LexiconType;
  editingEntry: LexiconEntry | null;
};

function parseTags(raw: string): string[] {
  return raw
    .split(/[,\n،]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function mergeUniqueTags(existing: string[], incoming: string[]): string[] {
  const seen = new Set(existing);
  const next = [...existing];
  for (const tag of incoming) {
    if (!seen.has(tag)) {
      seen.add(tag);
      next.push(tag);
    }
  }
  return next;
}

function getLexiconErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "Can't reach the server. Check your connection.";
    const message = (error.response.data as { message?: unknown } | undefined)
      ?.message;
    if (typeof message === "string") return message;
    if (Array.isArray(message) && typeof message[0] === "string") {
      return message[0];
    }
  }
  return "Operation failed. Please try again.";
}

type TagListInputProps = {
  id: string;
  label: string;
  hint: string;
  placeholder: string;
  tags: string[];
  draft: string;
  disabled?: boolean;
  chipClassName?: string;
  onDraftChange: (value: string) => void;
  onTagsChange: (tags: string[]) => void;
};

function TagListInput({
  id,
  label,
  hint,
  placeholder,
  tags,
  draft,
  disabled = false,
  chipClassName = "bg-gray-100 text-gray-800",
  onDraftChange,
  onTagsChange,
}: TagListInputProps) {
  const commitDraft = () => {
    const parsed = parseTags(draft);
    if (parsed.length === 0) return;
    onTagsChange(mergeUniqueTags(tags, parsed));
    onDraftChange("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commitDraft();
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-gray-900">
          {label}
        </label>
        <span className="text-[11px] text-gray-400">
          {tags.length} {tags.length === 1 ? "item" : "items"}
        </span>
      </div>

      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          dir="auto"
          value={draft}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => {
            const val = e.target.value;
            if (val.includes(",") || val.includes("،")) {
              const parsed = parseTags(val);
              if (parsed.length > 0) {
                onTagsChange(mergeUniqueTags(tags, parsed));
              }
              onDraftChange("");
              return;
            }
            onDraftChange(val);
          }}
          onKeyDown={handleKeyDown}
          onBlur={commitDraft}
          className={inputClass}
        />
        <button
          type="button"
          onClick={commitDraft}
          disabled={disabled || !draft.trim()}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-gray-200 bg-gray-50 px-3 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={14} aria-hidden="true" />
          Add
        </button>
      </div>

      <p className="text-xs text-gray-500">{hint}</p>

      {tags.length > 0 && (
        <div className="mt-1 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-gray-100 bg-gray-50/70 p-2">
          {tags.map((tag) => (
            <span
              key={tag}
              dir="auto"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${chipClassName}`}
            >
              <span>{tag}</span>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onTagsChange(tags.filter((t) => t !== tag))}
                aria-label={`Remove ${tag}`}
                className="cursor-pointer rounded-full p-0.5 opacity-60 transition-opacity hover:opacity-100 disabled:pointer-events-none"
              >
                <X size={11} aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function LexiconModalForm({
  defaultType,
  editingEntry,
  onClose,
}: {
  defaultType: LexiconType;
  editingEntry: LexiconEntry | null;
  onClose: () => void;
}) {
  const isEditing = Boolean(editingEntry);
  const queryClient = useQueryClient();

  const [type, setType] = useState<LexiconType>(
    editingEntry?.type ?? defaultType,
  );
  const [keyInput, setKeyInput] = useState(editingEntry?.key ?? "");
  const [keyError, setKeyError] = useState<string | null>(null);

  const [triggers, setTriggers] = useState<string[]>(
    editingEntry?.triggers ?? [],
  );
  const [triggersDraft, setTriggersDraft] = useState("");

  const [matchTerms, setMatchTerms] = useState<string[]>(
    editingEntry?.matchTerms ?? [],
  );
  const [matchTermsDraft, setMatchTermsDraft] = useState("");

  const [words, setWords] = useState<string[]>(editingEntry?.words ?? []);
  const [wordsDraft, setWordsDraft] = useState("");

  const [isActive, setIsActive] = useState<boolean>(
    editingEntry?.isActive ?? true,
  );

  const createMutation = useMutation({
    mutationFn: createChatLexiconAPI,
    onSuccess: () => {
      toast.success("Lexicon entry created successfully!");
      void queryClient.invalidateQueries({
        queryKey: ["ai-assistant", "lexicon"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["ai-assistant", "options"],
      });
      onClose();
    },
    onError: (error) => {
      useAlertStore
        .getState()
        .showAlert({ message: getLexiconErrorMessage(error) });
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateChatLexiconAPI,
    onSuccess: () => {
      toast.success("Lexicon entry updated successfully!");
      void queryClient.invalidateQueries({
        queryKey: ["ai-assistant", "lexicon"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["ai-assistant", "options"],
      });
      onClose();
    },
    onError: (error) => {
      useAlertStore
        .getState()
        .showAlert({ message: getLexiconErrorMessage(error) });
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleFillExample = () => {
    setKeyError(null);
    if (type === "synonym") {
      setKeyInput("sneakers");
      setTriggers(["كوتشي", "سنيكرز", "شوز", "sneakers", "shoes"]);
      setMatchTerms(["sneakers", "shoes", "كوتشي", "حذاء"]);
      setWords([]);
    } else {
      setKeyInput("stop_words_custom");
      setTriggers([]);
      setMatchTerms([]);
      setWords(["عاوز", "بدور", "عندكم", "looking", "please"]);
    }
    setTriggersDraft("");
    setMatchTermsDraft("");
    setWordsDraft("");
    setIsActive(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    useAlertStore.getState().clearAlert();

    const finalTriggers = mergeUniqueTags(triggers, parseTags(triggersDraft));
    const finalMatchTerms = mergeUniqueTags(
      matchTerms,
      parseTags(matchTermsDraft),
    );
    const finalWords = mergeUniqueTags(words, parseTags(wordsDraft));

    if (!isEditing) {
      const trimmedKey = keyInput.trim();
      if (!trimmedKey) {
        setKeyError("Key is required (e.g. sneakers or stop_words_custom).");
        return;
      }

      if (
        type === "synonym" &&
        finalTriggers.length === 0 &&
        finalMatchTerms.length === 0
      ) {
        useAlertStore.getState().showAlert({
          message:
            "Please add at least one Trigger or Match Term for this synonym group.",
        });
        return;
      }

      if (type === "stop_word" && finalWords.length === 0) {
        useAlertStore.getState().showAlert({
          message:
            "Please add at least one word for this stop-word list.",
        });
        return;
      }

      createMutation.mutate({
        type,
        key: trimmedKey,
        triggers: finalTriggers,
        matchTerms: finalMatchTerms,
        words: finalWords,
        isActive,
      });
      return;
    }

    updateMutation.mutate({
      id: editingEntry!._id,
      payload: {
        triggers: finalTriggers,
        matchTerms: finalMatchTerms,
        words: finalWords,
        isActive,
      },
    });
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Contextual Hint Banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
        <Info size={16} className="mt-0.5 shrink-0 text-[#064E36]" />
        <div className="space-y-1">
          {type === "synonym" ? (
            <p>
              <strong>Synonym group:</strong> Maps chat words users search
              for (<strong>Triggers</strong>, e.g. <code>كوتشي</code>) to
              catalog keywords (<strong>Match Terms</strong>, e.g.{" "}
              <code>sneakers</code>).
            </p>
          ) : (
            <p>
              <strong>Stop-word list:</strong> Filler words (
              <strong>Words</strong>, e.g. <code>عاوز</code>,{" "}
              <code>looking</code>) ignored by AI search so matching stays
              accurate.
            </p>
          )}
          {!isEditing && (
            <button
              type="button"
              onClick={handleFillExample}
              className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#064E36] underline hover:text-emerald-950"
            >
              <Sparkles size={12} aria-hidden="true" />
              Fill example values
            </button>
          )}
        </div>
      </div>

      {/* Type & Key */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="lexicon-type"
            className="text-sm font-medium text-gray-900"
          >
            Type
          </label>
          <select
            id="lexicon-type"
            value={type}
            disabled={isEditing || isPending}
            onChange={(e) => setType(e.target.value as LexiconType)}
            className={`${inputClass} disabled:cursor-not-allowed`}
          >
            <option value="synonym">synonym (Synonym Group)</option>
            <option value="stop_word">stop_word (Stop-Word List)</option>
          </select>
          <p className="text-xs text-gray-500">
            {isEditing
              ? "Type cannot be changed when editing."
              : "Choose whether to add synonyms or stop words."}
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="lexicon-key"
            className="text-sm font-medium text-gray-900"
          >
            Key
          </label>
          <input
            id="lexicon-key"
            type="text"
            value={keyInput}
            disabled={isEditing || isPending}
            aria-invalid={!!keyError}
            placeholder={
              type === "synonym" ? "e.g. sneakers" : "e.g. stop_words_ar_extra"
            }
            onChange={(e) => {
              setKeyInput(e.target.value);
              if (keyError) setKeyError(null);
            }}
            className={inputClass}
          />
          {keyError ? (
            <p className="text-xs text-red-600">{keyError}</p>
          ) : (
            <p className="text-xs text-gray-500">
              {isEditing
                ? "Identifier is fixed after creation."
                : "Unique lowercase key (use underscores for spaces)."}
            </p>
          )}
        </div>
      </div>

      {/* Triggers & Match Terms (primary for synonym) */}
      <TagListInput
        id="lexicon-triggers"
        label="Triggers"
        hint="Words or phrases users type in chat. Press Enter or comma (,) to add — supports pasting comma-separated lists."
        placeholder="e.g. كوتشي, سنيكرز, sneakers, shoes"
        tags={triggers}
        draft={triggersDraft}
        disabled={isPending}
        chipClassName="bg-amber-50 text-amber-800"
        onDraftChange={setTriggersDraft}
        onTagsChange={setTriggers}
      />

      <TagListInput
        id="lexicon-match-terms"
        label="Match Terms"
        hint="Catalog/database keywords to match when a trigger appears. Press Enter or comma (,) to add."
        placeholder="e.g. sneakers, shoes, كوتشي, حذاء"
        tags={matchTerms}
        draft={matchTermsDraft}
        disabled={isPending}
        chipClassName="bg-emerald-50 text-[#064E36]"
        onDraftChange={setMatchTermsDraft}
        onTagsChange={setMatchTerms}
      />

      {/* Words (primary for stop_word, optional on synonym) */}
      <TagListInput
        id="lexicon-words"
        label="Words"
        hint={
          type === "stop_word"
            ? "Stop words to strip from queries (Arabic or English). Press Enter or comma (,) to add."
            : "Optional extra words associated with this entry (can stay empty for synonyms)."
        }
        placeholder="e.g. عاوز, بدور, عندكم"
        tags={words}
        draft={wordsDraft}
        disabled={isPending}
        chipClassName="bg-gray-100 text-gray-800"
        onDraftChange={setWordsDraft}
        onTagsChange={setWords}
      />

      {/* Active Toggle */}
      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-800">
        <input
          type="checkbox"
          checked={isActive}
          disabled={isPending}
          onChange={(e) => setIsActive(e.target.checked)}
          className="size-4 accent-[#064E36]"
        />
        <span className="font-medium">Active</span>
        <span className="text-xs text-gray-500">
          (Enable this entry immediately in Tal2a AI)
        </span>
      </label>

      <div className="flex justify-end gap-3 pt-1">
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          className="h-10 cursor-pointer rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50 disabled:opacity-60"
        >
          Cancel
        </button>
        <CustomButton
          type="submit"
          title={isEditing ? "Save changes" : "Add lexicon"}
          color="green"
          loading={isPending}
        />
      </div>
    </form>
  );
}

export function LexiconModal({
  open,
  onClose,
  defaultType,
  editingEntry,
}: LexiconModalProps) {
  const isEditing = Boolean(editingEntry);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? `Update ${editingEntry?.key}` : "Add AI Lexicon"}
      description={
        isEditing
          ? "Update triggers, match terms, words, or active status."
          : "Add a dynamic synonym group or stop-word list without redeploying."
      }
    >
      <LexiconModalForm
        key={editingEntry?._id ?? `new-${defaultType}`}
        defaultType={defaultType}
        editingEntry={editingEntry}
        onClose={onClose}
      />
    </Modal>
  );
}
