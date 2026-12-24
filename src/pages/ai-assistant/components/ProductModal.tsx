import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ImageOff,
  MapPin,
  Star,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/routes/routePaths";
import { formatChatProductPrice, type ChatProduct } from "../types";

type ProductModalProps = {
  product: ChatProduct | null;
  onClose: () => void;
};

export function ProductModal({ product, onClose }: ProductModalProps) {
  const [selectedImg, setSelectedImg] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const images = product.image_urls ?? [];
  const activeIdx = selectedImg < images.length ? selectedImg : 0;
  const activeSrc = images[activeIdx];
  const broken = !activeSrc || failedImages[activeIdx];
  const detailId = product._id ?? product.id;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product modal"
          className="absolute right-4 top-4 inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-900"
        >
          <X size={16} aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Product Image Stage */}
          <div className="flex flex-col gap-3">
            <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-2xl bg-gray-50 p-3 sm:h-72">
              {broken ? (
                <ImageOff
                  size={36}
                  aria-hidden="true"
                  className="text-gray-300"
                />
              ) : (
                <img
                  src={activeSrc}
                  alt={product.name}
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [activeIdx]: true }))
                  }
                  className="max-h-full w-full object-contain"
                />
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setSelectedImg(
                        (prev) => (prev - 1 + images.length) % images.length,
                      )
                    }
                    className="absolute left-2 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-sm hover:bg-white"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setSelectedImg((prev) => (prev + 1) % images.length)
                    }
                    className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-sm hover:bg-white"
                  >
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => setSelectedImg(i)}
                    className={`size-14 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 ${
                      i === activeIdx
                        ? "border-[#064E36]"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={src}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2 pr-8">
              {product.brand && (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#064E36]">
                  {product.brand}
                </span>
              )}
              {product.garment_type && (
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium capitalize text-gray-700">
                  {product.garment_type}
                </span>
              )}
            </div>

            <h2
              dir="auto"
              className="mt-3 text-xl font-bold text-gray-900"
            >
              {product.name}
            </h2>

            <div className="mt-2 flex items-center gap-4">
              <span className="text-lg font-bold tabular-nums text-[#064E36]">
                {formatChatProductPrice(product)}
              </span>
              {product.rating !== undefined && (
                <span className="inline-flex items-center gap-1 text-sm tabular-nums text-gray-600">
                  <Star
                    size={14}
                    aria-hidden="true"
                    className="fill-amber-400 text-amber-400"
                  />
                  {product.rating}
                </span>
              )}
            </div>

            {product.description && (
              <p
                dir="auto"
                className="mt-3 text-sm leading-relaxed text-gray-500"
              >
                {product.description}
              </p>
            )}

            {product.sizes && product.sizes.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-gray-700">Sizes</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {product.sizes.map((size) => (
                    <span
                      key={size}
                      className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-700"
                    >
                      {size}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {product.store_location && (
              <p className="mt-4 flex items-center gap-1.5 text-xs text-gray-500">
                <MapPin size={14} aria-hidden="true" className="shrink-0" />
                <span>{product.store_location}</span>
              </p>
            )}

            {detailId && (
              <div className="mt-auto pt-5">
                <Link
                  to={`${ROUTES.PRODUCTS}/${encodeURIComponent(detailId)}`}
                  onClick={onClose}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#064E36] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                >
                  <span>Open Full Product Page</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
