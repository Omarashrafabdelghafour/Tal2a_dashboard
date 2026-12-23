import { Mail, MapPin } from "lucide-react";
import type { Brand } from "../types";
import { initialsOf } from "@/pages/users/features/utils";
import { colorFor } from "@/pages/users/features/utils";
export function BrandCard({ brand }: { brand: Brand }) {
  return (
    <article className="flex h-full flex-col items-center gap-4 rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-lg">
      <span
        aria-hidden="true"
        className={`flex size-20 items-center justify-center rounded-2xl text-2xl font-bold ${colorFor(brand._id)}`}
      >
        {initialsOf(brand.name)}
      </span>

      <h3 className="text-xl font-bold text-gray-900">{brand.name}</h3>

      <div className="w-full space-y-2 text-sm text-gray-500">
        <p className="flex items-center justify-center gap-1.5">
          <MapPin size={14} aria-hidden="true" className="shrink-0" />
          <span className="truncate">{brand.store_location || "—"}</span>
        </p>
        <p className="flex items-center justify-center gap-1.5">
          <Mail size={14} aria-hidden="true" className="shrink-0" />
          <span className="truncate">{brand.owner_email || "—"}</span>
        </p>
      </div>
    </article>
  );
}