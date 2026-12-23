import { CoverflowCarousel } from "./CoverflowCarousel";
import { useGetAllBrands } from "./useGetAllBrands";
import { BrandCard } from "./BrandCard";

export function BrandsCarouselSection() {
  const { data: brands, isPending, isError, refetch } = useGetAllBrands();

  if (isPending) {
    return (
      <div aria-busy="true" className="flex justify-center gap-6 py-12">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-56 w-64 animate-pulse rounded-2xl bg-gray-100" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="rounded-2xl border border-gray-200 bg-white p-6 text-center">
        <p className="text-sm text-gray-900">Couldn't load brands.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-3 rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Try again
        </button>
      </div>
    );
  }

  if (brands.length === 0) {
    return <p className="py-12 text-center text-sm text-gray-500">No brands yet.</p>;
  }

  return (
    <CoverflowCarousel
      items={brands}
      getKey={(b) => b._id}
      renderItem={(b) => <BrandCard brand={b} />}
    />
  );
}