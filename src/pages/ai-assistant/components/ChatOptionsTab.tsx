import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  MessageSquare,
  RefreshCw,
  Search,
  Sparkles,
  Tag,
} from "lucide-react";

import { useAlertStore } from "@/lib/alertStore";
import { getChatOptionsAPI } from "../aiAssistantAPI";

type ChatOptionsTabProps = {
  onRunQuickAsk?: (query: string) => void;
};

export function ChatOptionsTab({ onRunQuickAsk }: ChatOptionsTabProps) {
  const [filterText, setFilterText] = useState("");

  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ["ai-assistant", "options"],
    queryFn: ({ signal }) => getChatOptionsAPI(signal),
    staleTime: 60_000,
  });

  useEffect(() => {
    if (!isPending && isError) {
      useAlertStore.getState().showAlert({
        message: "Couldn't load AI chat options.",
        actionLabel: "Try again",
        onAction: () => void refetch(),
      });
    }
  }, [isPending, isError, refetch]);

  if (isPending) {
    return (
      <div aria-busy="true" className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-2xl border border-gray-200 bg-white"
            />
          ))}
        </div>
        <div className="h-48 animate-pulse rounded-2xl border border-gray-200 bg-white" />
        <div className="h-64 animate-pulse rounded-2xl border border-gray-200 bg-white" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <button
          type="button"
          onClick={() => void refetch()}
          className="cursor-pointer rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Try again
        </button>
      </div>
    );
  }

  const synonyms = data.synonyms ?? [];
  const brands = data.brands ?? [];
  const garmentTypes = data.garmentTypes ?? [];
  const sizes = data.sizes ?? [];
  const genders = data.genders ?? [];
  const quickAsks = data.quickAsks ?? [];

  const q = filterText.trim().toLowerCase();
  const filteredSynonyms = q
    ? synonyms.filter(
        (s) =>
          s.key.toLowerCase().includes(q) ||
          s.triggers.some((t) => t.toLowerCase().includes(q)) ||
          s.matchTerms.some((m) => m.toLowerCase().includes(q)),
      )
    : synonyms;

  const filteredGarmentTypes = q
    ? garmentTypes.filter((g) => g.toLowerCase().includes(q))
    : garmentTypes;

  const summaryItems = [
    { label: "Synonyms", count: synonyms.length },
    { label: "Brands", count: brands.length },
    { label: "Garment Types", count: garmentTypes.length },
    { label: "Sizes", count: sizes.length },
    { label: "Genders", count: genders.length },
    { label: "Quick Asks", count: quickAsks.length },
  ];

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter synonyms or garment types..."
            aria-label="Filter chat options"
            className="h-9 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#064E36] focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
          />
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw
            size={14}
            className={isFetching ? "animate-spin" : ""}
            aria-hidden="true"
          />
          <span>Refresh</span>
        </button>
      </div>

      {/* Summary Counts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {summaryItems.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-xs"
          >
            <p className="text-xs font-medium text-gray-500">{item.label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-gray-900">
              {item.count}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Asks */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles size={16} className="text-[#064E36]" aria-hidden="true" />
          <h2 className="text-sm font-bold text-gray-900">
            Quick Asks ({quickAsks.length})
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickAsks.map((item) => (
            <button
              key={`${item.label}-${item.query}`}
              type="button"
              onClick={() => onRunQuickAsk?.(item.query)}
              title={`Try "${item.query}" in AI Chat`}
              className="group inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs transition-colors hover:border-[#064E36] hover:bg-emerald-50"
            >
              <span className="font-semibold text-gray-900 group-hover:text-[#064E36]">
                {item.label}
              </span>
              <span className="text-gray-400">·</span>
              <span className="text-gray-500">{item.query}</span>
              <MessageSquare
                size={12}
                className="ml-0.5 text-gray-400 group-hover:text-[#064E36]"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </section>

      {/* Brands, Genders, Sizes */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-bold text-gray-900">
            Brands ({brands.length})
          </h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {brands.map((brand) => (
              <span
                key={brand}
                className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-[#064E36]"
              >
                {brand}
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-bold text-gray-900">
            Genders ({genders.length})
          </h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {genders.map((gender) => (
              <span
                key={gender}
                className="rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-medium capitalize text-sky-700"
              >
                {gender}
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-bold text-gray-900">
            Sizes ({sizes.length})
          </h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {sizes.map((size) => (
              <span
                key={size}
                className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-semibold text-gray-700"
              >
                {size}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* Garment Types */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2">
          <Tag size={15} className="text-[#064E36]" aria-hidden="true" />
          <h2 className="text-sm font-bold text-gray-900">
            Garment Types ({filteredGarmentTypes.length})
          </h2>
        </div>
        {filteredGarmentTypes.length === 0 ? (
          <p className="text-xs text-gray-400">No garment types match filter.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {filteredGarmentTypes.map((type) => (
              <span
                key={type}
                className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-xs capitalize text-gray-700"
              >
                {type}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Synonyms */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-gray-900">
          Synonyms ({filteredSynonyms.length})
        </h2>

        {filteredSynonyms.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center text-xs text-gray-400">
            No synonyms match your filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredSynonyms.map((syn) => (
              <article
                key={syn.key}
                className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-xs font-semibold text-[#064E36]">
                    {syn.key}
                  </span>
                  <span className="text-[11px] text-gray-400">
                    {syn.triggers.length} triggers · {syn.matchTerms.length}{" "}
                    match terms
                  </span>
                </div>

                <div className="mt-3 space-y-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                      Triggers
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {syn.triggers.map((trigger) => (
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
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                      Match Terms
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {syn.matchTerms.map((term) => (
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
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
