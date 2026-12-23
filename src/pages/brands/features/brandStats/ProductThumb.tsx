import { Package } from "lucide-react";
import { useState } from "react";

export function ProductThumb({ src }: { src?: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400"
      >
        <Package size={16} />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className="size-10 shrink-0 rounded-lg bg-gray-100 object-cover"
    />
  );
}