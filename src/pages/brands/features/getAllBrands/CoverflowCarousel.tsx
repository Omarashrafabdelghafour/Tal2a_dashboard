import { useId, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import {
  EffectCoverflow,
  Keyboard,
  Navigation,
  Pagination,
} from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/navigation";
import "swiper/css/pagination";

type CoverflowCarouselProps<T> = {
  items: T[];
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
};

export function CoverflowCarousel<T>({
  items,
  getKey,
  renderItem,
}: CoverflowCarouselProps<T>) {
  const rawId = useId();
  const safeId = rawId.replace(/:/g, "");
  const prevClass = `coverflow-prev-${safeId}`;
  const nextClass = `coverflow-next-${safeId}`;
  const paginationClass = `coverflow-pagination-${safeId}`;

  return (
    <div className="relative w-full max-w-full overflow-x-clip py-2">
      <div className="relative">
        <Swiper
          modules={[EffectCoverflow, Pagination, Navigation, Keyboard]}
          effect="coverflow"
          grabCursor
          centeredSlides
          slidesPerView="auto"
          initialSlide={Math.floor(items.length / 2)}
          speed={450}
          keyboard={{ enabled: true }}
          navigation={{
            prevEl: `.${prevClass}`,
            nextEl: `.${nextClass}`,
          }}
          pagination={{
            el: `.${paginationClass}`,
            clickable: true,
          }}
          coverflowEffect={{
            rotate: 34,
            stretch: -18,
            depth: 220,
            modifier: 1.15,
            slideShadows: true,
          }}
          className="tal2a-coverflow-swiper "
        >
          {items.map((item) => (
            <SwiperSlide
              key={getKey(item)}
              className="w-60! sm:w-72! select-none rounded-2xl"
            >
              {renderItem(item)}
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Left / Right horizontal navigation buttons */}
        {items.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous brand"
              className={`${prevClass} absolute left-1 top-1/2 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white/95 text-gray-700 shadow-md backdrop-blur transition-all hover:bg-[#064E36] hover:text-white disabled:pointer-events-none disabled:opacity-35 sm:left-4 sm:size-10`}
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next brand"
              className={`${nextClass} absolute right-1 top-1/2 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white/95 text-gray-700 shadow-md backdrop-blur transition-all hover:bg-[#064E36] hover:text-white disabled:pointer-events-none disabled:opacity-35 sm:right-4 sm:size-10`}
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </>
        )}

        {/* 3D soft ground shadow beneath the fanned cards */}
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto -mt-4 h-6 w-3/4 max-w-2xl rounded-full bg-black/15 blur-xl"
        />
      </div>

      {/* Pagination dots */}
      <div
        className={`${paginationClass} tal2a-coverflow-pagination mt-6 flex items-center justify-center gap-1.5`}
      />
    </div>
  );
}
