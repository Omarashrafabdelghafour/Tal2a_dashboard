import { useState } from "react";
import { ImageOff, Star } from "lucide-react";
import type { Product } from "./getAllProductsAPI";

export type Column = {
  id: string;
  header: string;
  cell: (product: Product) => React.ReactNode;
};

const number = new Intl.NumberFormat("en-US");

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
const sortSizes = (sizes: string[]) =>
  [...sizes].sort(
    (a, b) =>
      SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b) || Number(a) - Number(b),
  );

// Ask Cloudinary for a small thumbnail instead of the full image
const thumbnail = (url: string) =>
  url.replace(
    "/image/upload/",
    "/image/upload/w_96,h_96,c_fill,f_auto,q_auto/",
  );

function ProductImage({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className="flex size-12 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
        <ImageOff size={16} aria-label="No image" />
      </span>
    );
  }

  return (
    <img
      src={thumbnail(src)}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="size-12 max-w-none rounded-lg bg-gray-100 object-cover"
    />
  );
}

export const columns: Column[] = [
  {
    id: "image",
    header: "Image",
    cell: (p) => <ProductImage src={p.image_urls?.[0]} alt={p.name} />,
  },
  {
    id: "name",
    header: "Name",
    cell: (p) => (
      <span dir="auto" className="whitespace-nowrap font-medium text-gray-900">
        {p.name}
      </span>
    ),
  },
  {
    id: "description",
    header: "Description",
    cell: (p) => (
      <p
        dir="auto"
        title={p.description}
        className="line-clamp-2 w-56 text-gray-500"
      >
        {p.description || "—"}
      </p>
    ),
  },
  {
    id: "brand",
    header: "Brand",
    cell: (p) => (
      <span className="whitespace-nowrap text-gray-900">{p.brand}</span>
    ),
  },
  {
    id: "price",
    header: "Price",
    cell: (p) => (
      <span className="whitespace-nowrap font-semibold tabular-nums text-gray-900">
        {p.price ? `${p.price.currency} ${number.format(p.price.price)}` : "—"}
      </span>
    ),
  },
  {
    id: "garment_type",
    header: "Garment type",
    cell: (p) => (
      <span className="whitespace-nowrap capitalize text-gray-900">
        {p.garment_type}
      </span>
    ),
  },
  {
    id: "rating",
    header: "Rating",
    cell: (p) => (
      <span className="inline-flex items-center gap-1 tabular-nums text-gray-900">
        <Star
          size={14}
          aria-hidden="true"
          className="fill-amber-400 text-amber-400"
        />
        {p.rating ?? "—"}
      </span>
    ),
  },
  {
    id: "sizes",
    header: "Sizes",
    cell: (p) => (
      <div className="flex w-44 flex-wrap gap-1">
        {sortSizes(p.sizes ?? []).map((size) => (
          <span
            key={size}
            className="rounded-md bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-700"
          >
            {size}
          </span>
        ))}
      </div>
    ),
  },
  {
    id: "owner_email",
    header: "Owner email",
    cell: (p) => (
      <span className="whitespace-nowrap text-gray-600">{p.owner_email}</span>
    ),
  },
  {
    id: "quantity",
    header: "Quantity",
    cell: (p) => (
      <span className="tabular-nums text-gray-900">{p.quantity ?? "—"}</span>
    ),
  },
  {
    id: "store_location",
    header: "Store location",
    cell: (p) => (
      <span className="whitespace-nowrap text-gray-600">
        {p.store_location}
      </span>
    ),
  },
];
