import { ArrowRight, Mail, MapPin } from "lucide-react";
import type { Brand } from "../types";
import { colorFor, initialsOf } from "@/pages/users/features/utils";

export function BrandCard({ brand }: { brand: Brand }) {
  return (
    <article className="group flex min-h-72 flex-col overflow-hidden rounded-2xl border border-gray-200/90 bg-white text-center shadow-xl transition-all duration-300 hover:border-emerald-700/40 hover:shadow-2xl">
      {/* Top accent header */}
      <div className="h-20 w-full bg-gradient-to-br from-[#064E36] via-emerald-800 to-emerald-700" />

      {/* Brand badge + details */}
      <div className="flex flex-1 flex-col items-center px-5 pb-5">
        <span
          aria-hidden="true"
          className={`-mt-9 flex size-16 items-center justify-center rounded-2xl border-4 border-white text-xl font-bold shadow-md ${colorFor(brand._id)}`}
        >
          {initialsOf(brand.name)}
        </span>

        <h3 className="mt-3 line-clamp-1 text-lg font-bold text-gray-900">
          {brand.name}
        </h3>

        <div className="mt-3 w-full space-y-2 text-xs text-gray-500">
          <p className="flex items-center justify-center gap-1.5">
            <MapPin size={14} aria-hidden="true" className="shrink-0 text-emerald-700" />
            <span className="truncate">{brand.store_location || "—"}</span>
          </p>
          <p className="flex items-center justify-center gap-1.5">
            <Mail size={14} aria-hidden="true" className="shrink-0 text-emerald-700" />
            <span className="truncate">{brand.owner_email || "—"}</span>
          </p>
        </div>

        <div className="mt-auto pt-4">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 transition-colors group-hover:bg-[#064E36] group-hover:text-white">
            Open brand
            <ArrowRight size={13} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
