import { PageHeader } from "@/components/ui/shared/PageHeader";
import { AddBrandButton } from "./features/addBrand/AddBrandButton";
import { BrandsCarouselSection } from "./features/getAllBrands/BrandsCarouselSection";
import { Search, X } from "lucide-react";
import { useState, type FormEvent } from "react";

export const BrandsPage = () => {
  const [searchInput, setSearchInput] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmittedSearch(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSubmittedSearch("");
  };

  return (
    <>
      <section className="flex flex-wrap items-center justify-between gap-4">
        <PageHeader
          title="Brands"
          description="Stores selling on Tal2a. Approve new stores, set commission, watch quality and pay them."
        />
        <AddBrandButton />
      </section>
      <section className="mt-6 space-y-4">
        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="relative w-full max-w-md"
        >
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by brand name, email or location..."
            aria-label="Search brands"
            className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-24 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 [&::-webkit-search-cancel-button]:hidden"
          />
          <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="cursor-pointer rounded p-1 text-gray-400 transition-colors hover:text-gray-700"
              >
                <X size={15} />
              </button>
            )}
            <kbd className="pointer-events-none rounded-md border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-sans text-[11px] text-gray-500">
              Enter
            </kbd>
          </div>
        </form>
        <BrandsCarouselSection search={submittedSearch} />
      </section>
    </>
  );
};
