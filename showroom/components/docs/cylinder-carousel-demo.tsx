"use client";

import { CylinderCarousel } from "@/components/ui/cylinder-carousel";

const IMAGES = [
  { src: "/play/scene7.svg", alt: "jellyfish" },
  { src: "/play/scene0.svg", alt: "jellyfish" },
  { src: "/play/scene5.svg", alt: "jellyfish" },
  { src: "/play/scene2.svg", alt: "jellyfish" },
  { src: "/play/scene2.svg", alt: "jellyfish" },
  { src: "/play/scene4.svg", alt: "jellyfish" },
  { src: "/play/scene2.svg", alt: "jellyfish" },
  { src: "/play/scene6.svg", alt: "jellyfish" },
  { src: "/play/scene2.svg", alt: "jellyfish" },
  { src: "/play/scene0.svg", alt: "jellyfish" },
  { src: "/play/scene1.svg", alt: "jellyfish" },
  { src: "/play/scene0.svg", alt: "jellyfish" },
];

export function CylinderCarouselDemo() {
  return (
    <div className="w-full">
      <CylinderCarousel images={IMAGES} />
    </div>
  );
}
