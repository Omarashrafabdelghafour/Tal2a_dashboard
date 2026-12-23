import { ArrowLeft, ExternalLink, Mail, MapPin } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";

import { UserStatusBadge } from "@/components/ui/shared/UserStatusBadge";
import { BanUserButton } from "@/pages/users/features/banUser/BanUserButton";
import { getUsersAPI } from "@/pages/users/features/getAllUsers/usersAPI";
import { usersKeys } from "@/pages/users/features/getAllUsers/useUsers";
import { BrandStatsSection } from "./features/brandStats/BrandStatsSection";
import { DeleteBrandButton } from "./features/deleteBrand/DeleteBrandButton";
import { useGetAllBrands } from "./features/getAllBrands/useGetAllBrands";
import type { Brand } from "./features/types";

function getBrandMapsUrl(brand: Brand): string | null {
  const lat = brand.latitude ?? brand.coordinates?.coordinates?.[1];
  const lng = brand.longitude ?? brand.coordinates?.coordinates?.[0];

  if (typeof lat === "number" && Number.isFinite(lat) && typeof lng === "number" && Number.isFinite(lng)) {
    return `https://www.google.com/maps?q=${lat},${lng}`;
  }

  if (brand.store_location?.trim()) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(brand.store_location.trim())}`;
  }

  return null;
}

export function BrandStatsPage() {
  const { brandId, brandName } = useParams<{
    brandId: string;
    brandName: string;
  }>();

  const { data: brands } = useGetAllBrands();
  const brand = brands?.find((b) => b._id === brandId);
  const ownerEmail = brand?.owner_email?.trim() ?? "";

  const ownerQuery = { page: 1, limit: 10, search: ownerEmail };
  const { data: ownerData, isPending: isOwnerLoading } = useQuery({
    queryKey: usersKeys.list(ownerQuery),
    queryFn: ({ signal }) => getUsersAPI(ownerQuery, signal),
    enabled: Boolean(ownerEmail),
  });

  const owner = ownerData?.body?.users?.find(
    (u) => u.email.toLowerCase() === ownerEmail.toLowerCase(),
  );

  if (!brandId || !brandName) return null;

  const mapsHref = brand ? getBrandMapsUrl(brand) : null;
  const displayName = brand?.name ?? brandName;

  return (
    <div className="space-y-6">
      <Link
        to="/brands"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Brands
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900">{displayName}</h1>
            {owner && <UserStatusBadge blocked={owner.blocked} />}
          </div>

          {brand && (
            <div className="flex flex-col gap-1.5 text-sm text-gray-600">
              {brand.owner_email && (
                <div className="flex items-center gap-2">
                  <Mail size={15} aria-hidden="true" className="shrink-0 text-gray-400" />
                  <span>{brand.owner_email}</span>
                </div>
              )}

              {mapsHref && (
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-2 text-emerald-700 hover:underline"
                >
                  <MapPin size={15} aria-hidden="true" className="shrink-0" />
                  <span>{brand.store_location || "View location on Google Maps"}</span>
                  <ExternalLink size={13} aria-hidden="true" className="shrink-0" />
                </a>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {ownerEmail && isOwnerLoading ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-gray-100" />
          ) : (
            owner && (
              <BanUserButton
                mode={owner.blocked ? "unban" : "ban"}
                label={owner.blocked ? "Remove Ban" : "Ban Owner"}
                user={{
                  id: owner._id,
                  name: owner.username || brand?.owner_email || displayName,
                }}
              />
            )
          )}

          <DeleteBrandButton
            brand={{
              _id: brandId,
              name: displayName,
            }}
          />
        </div>
      </div>

      {/* key resets the limit select when the brand changes */}
      <BrandStatsSection key={brandName} brandName={brandName} />
    </div>
  );
}
