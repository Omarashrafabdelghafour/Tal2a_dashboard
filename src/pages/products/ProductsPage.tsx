import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { PageHeader } from "@/components/ui/shared/PageHeader";
import { useGetAllBrands } from "@/pages/brands/features/getAllBrands/useGetAllBrands";
import { ProductsTableSection } from "./getAllProducts/ProductsTableSection";

export const ProductsPage = () => {
  const [selectedBrand, setSelectedBrand] = useState("");
  const [page, setPage] = useState(1);

  const { data: brands, isPending: isBrandsLoading } = useGetAllBrands();

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader
          title="Products"
          description="Check photos, details and sizes before a product goes live."
        />

        <div className="relative min-w-52">
          <select
            aria-label="Filter products by brand"
            value={selectedBrand}
            disabled={isBrandsLoading}
            onChange={(e) => {
              setSelectedBrand(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white pl-3.5 pr-9 text-sm text-gray-800 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 disabled:bg-gray-50 disabled:text-gray-400"
          >
            <option value="">
              {isBrandsLoading ? "Loading brands…" : "All brands"}
            </option>
            {(brands ?? []).map((brand) => (
              <option key={brand._id} value={brand.name}>
                {brand.name}
              </option>
            ))}
          </select>
          <ChevronDown
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
          />
        </div>
      </div>

      <ProductsTableSection
        brand={selectedBrand}
        page={page}
        onPageChange={setPage}
      />
    </section>
  );
};
