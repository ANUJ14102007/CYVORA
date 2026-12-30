"use client";

import { DiagonalCarousel } from "@/components/ui/diagonal-carousel";

const items = [
  { src: "/play/scene4.svg", title: "urban exploration" },
  { src: "/play/scene7.svg", title: "night scene" },
  { src: "/play/scene0.svg", title: "yellow wildflowers" },
  { src: "/play/scene3.svg", title: "street with mount fuji" },
  { src: "/play/scene4.svg", title: "bicycle shop" },
  { src: "/play/scene4.svg", title: "train window view" },
  { src: "/play/scene5.svg", title: "quiet afternoon" },
];

export function DiagonalCarouselDemo() {
  return (
    <>
      <DiagonalCarousel
        items={items}
        defaultActiveIndex={3}
        slideSize={250}
        className="bg-[#ececec] text-neutral-800 transition-colors duration-300 dark:bg-neutral-950 dark:text-neutral-100"
        style={{ fontFamily: '"Bricolage Grotesque", sans-serif' }}
      />
    </>
  );
}

export default DiagonalCarouselDemo;
