import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow, Pagination, Keyboard } from "swiper/modules";
import { Link } from "react-router-dom";

import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import type { Brand } from "../types";

type Item = Brand;

export function CoverflowCarousel({ items }: { items: Item[] }) {
  return (
    <div className="w-full max-w-full overflow-x-clip">
      <Swiper
        modules={[EffectCoverflow, Pagination, Keyboard]}
        effect="coverflow"
        grabCursor
        centeredSlides
        slidesPerView="auto"
        keyboard={{ enabled: true }}
        pagination={{
          el: ".coverflow-pagination", // render the dots in our own element
          clickable: true,
        }}
        coverflowEffect={{
          rotate: 40,
          stretch: 0,
          depth: 200,
          modifier: 1,
          slideShadows: true,
        }}
        className=" py-8"
      >
        {items.map((item) => (
          <SwiperSlide key={item._id} className="w-44! sm:w-56!">
            <Link
              to={`/brands/${encodeURIComponent(item._id)}/${encodeURIComponent(item.name)}/stats`}
              aria-label={`View ${item.name} stats`}
              draggable={false}
              className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
              <div className="group relative flex min-h-64 flex-col items-center justify-center gap-6 rounded-[1rem] border border-emerald-900/10 bg-[#064E36] p-6 text-white ">
                {/* Decorative background */}
                <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full" />

                {/* Brand Name */}
                <h3 className="relative text-center text-2xl font-bold tracking-wide">
                  {item.name}
                </h3>

                {/* Brand Details */}
                <div className="relative flex flex-wrap items-center justify-center gap-2 text-[10px]">
                  <span className="rounded-full bg-white/15 px-2  font-medium text-emerald-50 ring-1 ring-white/10">
                    {item.owner_email}
                  </span>

                  <span className="rounded-full bg-emerald-300/20 px-2  font-medium text-emerald-100 ring-1 ring-emerald-200/20">
                    {item.store_location}
                  </span>
                </div>
              </div>
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
