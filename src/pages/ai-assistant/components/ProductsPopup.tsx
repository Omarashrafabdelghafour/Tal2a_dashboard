import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { ExternalLink, ImageOff, ShoppingBag, Star, X } from "lucide-react";
import { ROUTES } from "@/routes/routePaths";
import {
  formatChatProductPrice,
  getChatProductId,
  type ChatProduct,
} from "../types";

type ProductsPopupProps = {
  products: ChatProduct[] | null;
  timestamp: string;
  onClose: () => void;
  onViewProduct: (product: ChatProduct) => void;
};

export function ProductsPopup({
  products,
  timestamp,
  onClose,
  onViewProduct,
}: ProductsPopupProps) {
  const navigate = useNavigate();
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!products) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [products, onClose]);

  if (!products || products.length === 0) return null;

  const handleOpenProduct = (product: ChatProduct) => {
    const productId = product._id ?? product.id;
    onClose();
    if (productId) {
      navigate(`${ROUTES.PRODUCTS}/${encodeURIComponent(productId)}`);
      return;
    }
    onViewProduct(product);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Matching products"
        className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-[#064E36]">
              <ShoppingBag size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Matching Products ({products.length})
              </h2>
              {timestamp && (
                <p className="text-xs text-gray-400">Found at {timestamp}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close products popup"
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-900"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 overflow-y-auto p-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const pid = getChatProductId(product);
            const thumb = product.image_urls?.[0];
            const imageBroken = !thumb || failedIds[pid];

            return (
              <article
                key={pid}
                onClick={() => handleOpenProduct(product)}
                className="flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all hover:-translate-y-0.5 hover:border-emerald-700/40 hover:shadow-md"
              >
                <div className="relative flex h-44 items-center justify-center bg-gray-50">
                  {imageBroken ? (
                    <ImageOff
                      size={28}
                      aria-hidden="true"
                      className="text-gray-300"
                    />
                  ) : (
                    <img
                      src={thumb}
                      alt={product.name}
                      loading="lazy"
                      onError={() =>
                        setFailedIds((prev) => ({ ...prev, [pid]: true }))
                      }
                      className="h-full w-full object-cover"
                    />
                  )}
                  {product.brand && (
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#064E36] shadow-xs">
                      {product.brand}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-3.5">
                  <h3
                    dir="auto"
                    className="line-clamp-1 text-sm font-semibold text-gray-900"
                  >
                    {product.name}
                  </h3>

                  <div className="mt-1.5 flex items-center justify-between text-xs">
                    <span className="font-bold tabular-nums text-[#064E36]">
                      {formatChatProductPrice(product)}
                    </span>
                    {product.rating !== undefined && (
                      <span className="inline-flex items-center gap-1 tabular-nums text-gray-600">
                        <Star
                          size={12}
                          aria-hidden="true"
                          className="fill-amber-400 text-amber-400"
                        />
                        {product.rating}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenProduct(product);
                    }}
                    className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#064E36] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
                  >
                    <span>View Product</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}
