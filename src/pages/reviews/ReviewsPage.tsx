import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { PageHeader } from "@/components/ui/shared/PageHeader";
import { TablePagination } from "@/components/ui/shared/table/TablePagination";
import { useGetAllBrands } from "@/pages/brands/features/getAllBrands/useGetAllBrands";
import { ReviewsTable } from "./ReviewsTable";
import type { Review } from "./types";
import { useGetBrandReviews } from "./useGetBrandReviews";

const EMPTY_REVIEWS: Review[] = [];

export const ReviewsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedBrand, setSelectedBrand] = useState(
    () => searchParams.get("brand") ?? "",
  );
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const { data: brands, isPending: isBrandsLoading } = useGetAllBrands();
  const brandList = brands ?? [];
  const activeBrand = selectedBrand || brandList[0]?.name || "";

  const { data, isPending, isError, isFetching, refetch } = useGetBrandReviews({
    brand: activeBrand,
    page,
    limit,
  });

  const showTableSkeleton =
    isBrandsLoading || (Boolean(activeBrand) && isPending);

  const handleBrandChange = (nextBrand: string) => {
    setSelectedBrand(nextBrand);
    setPage(1);
    if (nextBrand) {
      setSearchParams({ brand: nextBrand }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader
          title="Reviews"
          description="Customer ratings and feedback submitted for brand orders."
        />

        <div className="relative min-w-52">
          <select
            aria-label="Filter reviews by brand"
            value={activeBrand}
            disabled={isBrandsLoading || brandList.length === 0}
            onChange={(e) => handleBrandChange(e.target.value)}
            className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white pl-3.5 pr-9 text-sm text-gray-800 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 disabled:bg-gray-50 disabled:text-gray-400"
          >
            {isBrandsLoading && <option value="">Loading brands…</option>}
            {!isBrandsLoading && brandList.length === 0 && (
              <option value="">No brands found</option>
            )}
            {brandList.map((brand) => (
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

      <section className="w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <ReviewsTable
          reviews={data?.reviews ?? EMPTY_REVIEWS}
          brand={activeBrand}
          limit={limit}
          isLoading={showTableSkeleton}
          isRefreshing={isFetching && !showTableSkeleton}
          isError={isError}
          hasBrands={brandList.length > 0}
          onRetry={() => void refetch()}
        />

        <TablePagination
          page={page}
          limit={limit}
          total={data?.total ?? 0}
          disabled={isFetching}
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </section>
    </section>
  );
};
