"use client";

import { ImageCollage } from "@/components/ui/image-collage";

const IMAGES = [
  { src: "/play/scene7.svg", x: 10, y: -15, rotate: 15 },
  { src: "/play/scene0.svg", x: 0, y: 10, rotate: -20 },
  { src: "/play/scene4.svg", x: -10, y: -30, rotate: 10 },
  { src: "/play/scene4.svg", x: 10, y: -10, rotate: -15 },
  { src: "/play/scene0.svg", x: 5, y: 10, rotate: 5 },
  { src: "/play/scene3.svg", x: 10, y: -20, rotate: -10 },
  { src: "/play/scene4.svg", x: 20, y: 40, rotate: 10 },
  { src: "/play/scene1.svg", x: 0, y: -20, rotate: -20 },
];

export function ImageCollageDemo() {
  return (
    <div className="w-full flex items-center justify-center overflow-hidden py-10">
      <ImageCollage images={IMAGES} />
    </div>
  );
}
