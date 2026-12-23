import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { BrandStatsSection } from "./features/brandStats/BrandStatsSection";
import { DeleteBrandButton } from "./features/deleteBrand/DeleteBrandButton";

export function BrandStatsPage() {
  const { brandId, brandName } = useParams<{
    brandId: string;
    brandName: string;
  }>();

  if (!brandId || !brandName) return null;
  return (
    <div className="space-y-6">
      <Link
        to="/brands"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Brands
      </Link>
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">{brandName}</h1>
        <DeleteBrandButton
          brand={{
            _id: brandId,
            name: brandName,
          }}
        />
      </div>

      {/* key resets the limit select when the brand changes */}
      <BrandStatsSection key={brandName} brandName={brandName} />
    </div>
  );
}
