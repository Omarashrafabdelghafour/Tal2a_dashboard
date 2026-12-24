import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ImageOff,
  Mail,
  MapPin,
  Package,
  Star,
} from "lucide-react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";

import { useAlertStore } from "@/lib/alertStore";
import { ROUTES } from "@/routes/routePaths";
import type { Product } from "./getAllProducts/getAllProductsAPI";
import { useGetAllProducts } from "./getAllProducts/useGetAllProducts";
import { useProduct } from "./productDetails/useProduct";

const number = new Intl.NumberFormat("en-US");
const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

const sortSizes = (sizes: string[]) =>
  [...sizes].sort(
    (a, b) =>
      SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b) || Number(a) - Number(b),
  );

function ProductDetailsView({ product }: { product: Product }) {
  const images = product.image_urls ?? [];
  const sortedSizes = sortSizes(product.sizes ?? []);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>(
    sortedSizes[0] ?? "",
  );
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const seeMoreRef = useRef<HTMLDivElement>(null);

  const { data: moreData } = useGetAllProducts({ page: 1, limit: 12 });
  const moreProducts = (moreData?.products ?? []).filter(
    (item) => item._id !== product._id,
  );

  const safeImageIndex =
    selectedImageIndex < images.length ? selectedImageIndex : 0;
  const activeImage = images[safeImageIndex];
  const isActiveImageBroken = !activeImage || failedImages[safeImageIndex];

  const handlePrevImage = () => {
    if (images.length <= 1) return;
    setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNextImage = () => {
    if (images.length <= 1) return;
    setSelectedImageIndex((prev) => (prev + 1) % images.length);
  };

  const scrollSeeMore = (direction: "left" | "right") => {
    if (!seeMoreRef.current) return;
    seeMoreRef.current.scrollBy({
      left: direction === "left" ? -280 : 280,
      behavior: "smooth",
    });
  };

  return (
    <div className="rounded-3xl border border-gray-200/80 bg-[#F3F4F6] p-5 shadow-sm sm:p-7">
      {/* Top Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to={ROUTES.PRODUCTS}
            aria-label="Back to products"
            className="inline-flex size-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-xs transition-colors hover:bg-gray-50 hover:text-gray-900"
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </Link>
          <span className="text-lg font-bold tracking-tight text-gray-900">
            {product.brand}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-xs">
            <Star
              size={14}
              aria-hidden="true"
              className="fill-amber-400 text-amber-400"
            />
            <span className="tabular-nums">{product.rating ?? "—"}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-xs">
            <Package size={14} aria-hidden="true" className="text-emerald-700" />
            <span className="tabular-nums">
              {product.quantity ?? 0} in stock
            </span>
          </span>
        </div>
      </div>

      {/* Main Showcase Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Image Gallery */}
        <div className="flex flex-col-reverse gap-4 sm:flex-row lg:col-span-7">
          {/* Vertical Thumbnails */}
          {images.length > 0 && (
            <div className="flex gap-3 overflow-x-auto pb-1 sm:flex-col sm:overflow-x-visible sm:pb-0">
              {images.map((src, index) => {
                const isSelected = index === safeImageIndex;
                return (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    onClick={() => setSelectedImageIndex(index)}
                    aria-label={`View image ${index + 1}`}
                    className={`size-16 shrink-0 cursor-pointer overflow-hidden rounded-2xl border-2 bg-white p-1 shadow-xs transition-all sm:size-20 ${
                      isSelected
                        ? "border-emerald-700 ring-2 ring-emerald-700/20"
                        : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    {failedImages[index] ? (
                      <span className="flex h-full w-full items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                        <ImageOff size={16} aria-hidden="true" />
                      </span>
                    ) : (
                      <img
                        src={src}
                        alt={`${product.name} thumbnail ${index + 1}`}
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [index]: true }))
                        }
                        className="h-full w-full rounded-xl object-cover"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Hero Image Stage */}
          <div className="relative flex min-h-80 flex-1 flex-col items-center justify-center overflow-hidden rounded-2xl bg-white p-6 shadow-xs sm:min-h-[430px]">
            {isActiveImageBroken ? (
              <div className="flex flex-col items-center gap-2 text-gray-400">
                <ImageOff size={40} aria-hidden="true" />
                <span className="text-xs">No product image available</span>
              </div>
            ) : (
              <div className="tal2a-product-stage flex w-full flex-col items-center justify-center">
                <img
                  key={activeImage}
                  src={activeImage}
                  alt={product.name}
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [safeImageIndex]: true,
                    }))
                  }
                  className="tal2a-product-switch max-h-88 w-full object-contain transition-transform duration-500 hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="tal2a-product-shadow mt-3 h-3 w-44 rounded-full bg-black/20 blur-md"
                />
              </div>
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white/90 text-gray-700 shadow-sm transition-colors hover:bg-gray-100"
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white/90 text-gray-700 shadow-sm transition-colors hover:bg-gray-100"
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right Info Cards */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Title, Price & Description Card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                {product.brand}
              </span>
              {product.garment_type && (
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium capitalize text-gray-700">
                  {product.garment_type}
                </span>
              )}
            </div>

            <h1 dir="auto" className="mt-3 text-xl font-bold text-gray-900 sm:text-2xl">
              {product.name}
            </h1>

            <p className="mt-1.5 text-lg font-bold tabular-nums text-gray-900">
              {product.price
                ? `${product.price.currency} ${number.format(product.price.price)}`
                : "—"}
            </p>

            {product.description && (
              <p dir="auto" className="mt-3 text-sm leading-relaxed text-gray-500">
                {product.description}
              </p>
            )}
          </div>

          {/* Sizes Card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-gray-900">Size</h2>

            {sortedSizes.length === 0 ? (
              <p className="mt-2 text-xs text-gray-400">No sizes specified.</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {sortedSizes.map((size) => {
                  const isSelected = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`inline-flex min-w-10 cursor-pointer items-center justify-center rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isSelected
                          ? "border-gray-900 bg-gray-900 text-white"
                          : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Specs Card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-gray-900">Specs</h2>

            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
              <div>
                <dt className="text-gray-400">Brand</dt>
                <dd className="mt-0.5 font-medium text-gray-900">
                  {product.brand || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-gray-400">Garment Type</dt>
                <dd className="mt-0.5 font-medium capitalize text-gray-900">
                  {product.garment_type || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-gray-400">Quantity</dt>
                <dd className="mt-0.5 font-medium tabular-nums text-gray-900">
                  {product.quantity ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-gray-400">Rating</dt>
                <dd className="mt-0.5 font-medium tabular-nums text-gray-900">
                  {product.rating ?? "—"} / 5
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-gray-400">Owner Email</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-gray-900">
                  <Mail size={13} aria-hidden="true" className="text-gray-400" />
                  <span className="truncate">{product.owner_email || "—"}</span>
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-gray-400">Store Location</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-gray-900">
                  <MapPin size={13} aria-hidden="true" className="text-gray-400" />
                  <span className="truncate">
                    {product.store_location || "—"}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Bottom "See more" Strip */}
      {moreProducts.length > 0 && (
        <div className="mt-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              See more
            </h2>
          </div>

          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => scrollSeeMore("left")}
              aria-label="Scroll more products left"
              className="mr-2 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-xs transition-colors hover:bg-gray-50"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>

            <div
              ref={seeMoreRef}
              className="flex flex-1 gap-3.5 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {moreProducts.map((item) => (
                <Link
                  key={item._id}
                  to={`${ROUTES.PRODUCTS}/${encodeURIComponent(item._id)}`}
                  className="group flex w-36 shrink-0 flex-col rounded-2xl border border-gray-100 bg-white p-2.5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-700/40 hover:shadow-md"
                >
                  <div className="flex h-24 w-full items-center justify-center overflow-hidden rounded-xl bg-gray-50">
                    {item.image_urls?.[0] ? (
                      <img
                        src={item.image_urls[0]}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                    ) : (
                      <ImageOff
                        size={20}
                        aria-hidden="true"
                        className="text-gray-300"
                      />
                    )}
                  </div>
                  <p
                    dir="auto"
                    className="mt-2 truncate text-xs font-semibold text-gray-900"
                  >
                    {item.name}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] tabular-nums text-gray-500">
                    {item.price
                      ? `${item.price.currency} ${number.format(item.price.price)}`
                      : "—"}
                  </p>
                </Link>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollSeeMore("right")}
              aria-label="Scroll more products right"
              className="ml-2 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-xs transition-colors hover:bg-gray-50"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const ProductsDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: product, isPending, isError, error, refetch } = useProduct(id);
  const notFound = axios.isAxiosError(error) && error.response?.status === 404;

  useEffect(() => {
    if (!isPending && (isError || !product)) {
      useAlertStore.getState().showAlert({
        message: notFound
          ? "This product doesn't exist."
          : "Couldn't load product details.",
        actionLabel: notFound ? undefined : "Try again",
        onAction: notFound ? undefined : () => void refetch(),
      });
    }
  }, [isPending, isError, product, notFound, refetch]);

  if (isPending) {
    return (
      <div
        aria-busy="true"
        className="rounded-3xl border border-gray-200 bg-[#F3F4F6] p-6"
      >
        <div className="mb-6 h-10 w-40 animate-pulse rounded-full bg-gray-200" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-2xl bg-white lg:col-span-7" />
          <div className="space-y-4 lg:col-span-5">
            <div className="h-32 animate-pulse rounded-2xl bg-white" />
            <div className="h-24 animate-pulse rounded-2xl bg-white" />
            <div className="h-44 animate-pulse rounded-2xl bg-white" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <div className="flex justify-center gap-3">
          <Link
            to={ROUTES.PRODUCTS}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Back to products
          </Link>
          {!notFound && (
            <button
              type="button"
              onClick={() => void refetch()}
              className="cursor-pointer rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  return <ProductDetailsView key={product._id} product={product} />;
};

export default ProductsDetailsPage;
