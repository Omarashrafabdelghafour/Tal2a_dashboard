import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronDown,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";

import { CustomButton } from "@/components/ui/shared/CustomBtn";
import { useAlertStore } from "@/lib/alertStore";
import { getChatLexiconAPI } from "../aiAssistantAPI";
import type { LexiconEntry, LexiconType } from "../types";
import { DeleteLexiconModal } from "./DeleteLexiconModal";
import { LexiconModal } from "./LexiconModal";

export function ChatLexiconTab() {
  const [lexiconType, setLexiconType] = useState<LexiconType>("stop_word");
  const [wordFilter, setWordFilter] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<LexiconEntry | null>(null);
  const [deletingEntry, setDeletingEntry] = useState<LexiconEntry | null>(null);

  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ["ai-assistant", "lexicon", lexiconType],
    queryFn: ({ signal }) => getChatLexiconAPI(lexiconType, signal),
    staleTime: 60_000,
  });

  useEffect(() => {
    if (!isPending && isError) {
      useAlertStore.getState().showAlert({
        message: "Couldn't load AI lexicon entries.",
        actionLabel: "Try again",
        onAction: () => void refetch(),
      });
    }
  }, [isPending, isError, refetch]);

  const entries = data ?? [];
  const q = wordFilter.trim().toLowerCase();

  return (
    <div className="space-y-5">
      {/* Type Selector, Filter & Add Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <select
              aria-label="Lexicon type"
              value={lexiconType}
              onChange={(e) => setLexiconType(e.target.value as LexiconType)}
              className="h-10 cursor-pointer appearance-none rounded-lg border border-gray-200 bg-white pl-3.5 pr-9 text-sm font-medium text-gray-800 focus:border-[#064E36] focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
            >
              <option value="stop_word">Stop Words (stop_word)</option>
              <option value="synonym">Synonym (synonym)</option>
            </select>
            <ChevronDown
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
            />
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              value={wordFilter}
              onChange={(e) => setWordFilter(e.target.value)}
              placeholder="Filter words or keys..."
              aria-label="Filter lexicon words"
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#064E36] focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw
              size={14}
              className={isFetching ? "animate-spin" : ""}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>

          <CustomButton
            title="Add Lexicon"
            icon={Plus}
            color="green"
            className="cursor-pointer"
            onClick={() => setIsAddOpen(true)}
          />
        </div>
      </div>

      {isPending ? (
        <div aria-busy="true" className="space-y-4">
          {Array.from({ length: 2 }, (_, i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-gray-200 bg-white"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <button
            type="button"
            onClick={() => void refetch()}
            className="cursor-pointer rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Try again
          </button>
        </div>
      ) : entries.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
          No lexicon entries found for &ldquo;{lexiconType}&rdquo;.
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => {
            const words = q
              ? entry.words.filter((w) => w.toLowerCase().includes(q))
              : entry.words;
            const triggers = q
              ? entry.triggers.filter((t) => t.toLowerCase().includes(q))
              : entry.triggers;
            const matchTerms = q
              ? entry.matchTerms.filter((m) => m.toLowerCase().includes(q))
              : entry.matchTerms;

            return (
              <article
                key={entry._id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-mono text-sm font-bold text-gray-900">
                      {entry.key}
                    </h3>
                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                      {entry.type}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        entry.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full ${
                          entry.isActive ? "bg-emerald-500" : "bg-red-500"
                        }`}
                      />
                      {entry.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="mr-1 text-xs text-gray-400">
                      {entry.words.length > 0 && `${words.length} words`}
                      {entry.words.length > 0 &&
                        entry.triggers.length > 0 &&
                        " · "}
                      {entry.triggers.length > 0 &&
                        `${triggers.length} triggers · ${matchTerms.length} match terms`}
                    </span>

                    <button
                      type="button"
                      onClick={() => setEditingEntry(entry)}
                      aria-label={`Edit ${entry.key}`}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      <Pencil size={13} aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingEntry(entry)}
                      aria-label={`Delete ${entry.key}`}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                {entry.words.length > 0 && (
                  <div className="mt-4">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                      Words
                    </p>
                    {words.length === 0 ? (
                      <p className="text-xs text-gray-400">
                        No words match &ldquo;{wordFilter}&rdquo;.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {words.map((word) => (
                          <span
                            key={word}
                            dir="auto"
                            className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-800"
                          >
                            {word}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {(entry.triggers.length > 0 || entry.matchTerms.length > 0) && (
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                        Triggers
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {triggers.map((trigger) => (
                          <span
                            key={trigger}
                            dir="auto"
                            className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800"
                          >
                            {trigger}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                        Match Terms
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {matchTerms.map((term) => (
                          <span
                            key={term}
                            dir="auto"
                            className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-700"
                          >
                            {term}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <LexiconModal
        open={isAddOpen || Boolean(editingEntry)}
        onClose={() => {
          setIsAddOpen(false);
          setEditingEntry(null);
        }}
        defaultType={lexiconType}
        editingEntry={editingEntry}
      />

      <DeleteLexiconModal
        entry={deletingEntry}
        onClose={() => setDeletingEntry(null)}
      />
    </div>
  );
}
