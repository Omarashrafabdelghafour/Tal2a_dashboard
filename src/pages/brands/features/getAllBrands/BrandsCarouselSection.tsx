import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAlertStore } from "@/lib/alertStore";
import { BrandCard } from "./BrandCard";
import { CoverflowCarousel } from "./CoverflowCarousel";
import { useGetAllBrands } from "./useGetAllBrands";

type BrandsCarouselSectionProps = {
  search: string;
};

export function BrandsCarouselSection({ search }: BrandsCarouselSectionProps) {
  const {
    data: brands,
    isPending,
    isError,
    refetch,
  } = useGetAllBrands({ search: search || undefined });

  useEffect(() => {
    if (!isPending && isError) {
      useAlertStore.getState().showAlert({
        message: "Couldn't load brands.",
        actionLabel: "Try again",
        onAction: () => void refetch(),
      });
    }
  }, [isPending, isError, refetch]);

  if (isPending) {
    return (
      <div aria-busy="true" className="flex justify-center gap-6 py-12">
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            className="h-72 w-64 animate-pulse rounded-2xl bg-gray-100"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 text-center">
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

  if (brands.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-gray-500">
        {search ? "No brands match your search." : "No brands yet."}
      </p>
    );
  }

  return (
    <CoverflowCarousel
      key={search}
      items={brands}
      getKey={(brand) => brand._id}
      renderItem={(brand) => (
        <Link
          to={`/brands/${encodeURIComponent(brand._id)}/${encodeURIComponent(brand.name)}/stats`}
          aria-label={`Open ${brand.name}`}
          draggable={false}
          className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
        >
          <BrandCard brand={brand} />
        </Link>
      )}
    />
  );
}
