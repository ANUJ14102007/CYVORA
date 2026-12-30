"use client";

import { PerspectiveCarousel } from "@/components/ui/perspective-carousel";

const items = [
  { src: "/play/scene4.svg", title: "urban exploration" },
  { src: "/play/scene7.svg", title: "night scene" },
  { src: "/play/scene0.svg", title: "yellow wildflowers" },
  { src: "/play/scene3.svg", title: "street with mount fuji" },
  { src: "/play/scene4.svg", title: "bicycle shop" },
  { src: "/play/scene4.svg", title: "train window view" },
];

export function PerspectiveCarouselDemo() {
  return (
    <>
      <PerspectiveCarousel
        items={items}
        defaultActiveIndex={3}
        slideWidth={210}
        className="bg-[#ececec] text-neutral-800 transition-colors duration-300 dark:bg-neutral-950 dark:text-neutral-100"
        style={{ fontFamily: '"Bricolage Grotesque", sans-serif' }}
      />
    </>
  );
}

export default PerspectiveCarouselDemo;
