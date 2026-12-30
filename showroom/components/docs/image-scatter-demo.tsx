"use client";

import { ImageScatter } from "@/components/ui/image-scatter";

export function ImageScatterDemo() {

  const mockData = [
    {
      heading: "Order is temporary while you're passing through",
      images: [
        "/play/scene2.svg",
        "/play/scene3.svg",
        "/play/scene4.svg",
        "/play/scene5.svg",
        "/play/scene6.svg",
        "/play/scene7.svg",
        "/play/scene0.svg",
        "/play/scene1.svg",
      ],
    },
    {
      heading: "Memories shuffle like cards in an endless deck",
      images: [
        "/play/scene2.svg",
        "/play/scene2.svg",
        "/play/scene3.svg",
        "/play/scene4.svg",
        "/play/scene5.svg",
        "/play/scene6.svg",
        "/play/scene7.svg",
        "/play/scene0.svg",
      ],
    },
    {
      heading: "Each moment scatters as another takes its place",
      images: [
        "/play/scene1.svg",
        "/play/scene2.svg",
        "/play/scene3.svg",
        "/play/scene3.svg",
        "/play/scene4.svg",
        "/play/scene5.svg",
        "/play/scene6.svg",
        "/play/scene7.svg",
      ],
    },
    {
      heading: "The fragments float before settling once more",
      images: [
        "/play/scene0.svg",
        "/play/scene1.svg",
        "/play/scene2.svg",
        "/play/scene3.svg",
        "/play/scene4.svg",
        "/play/scene4.svg",
        "/play/scene5.svg",
        "/play/scene6.svg",
      ],
    },
  ];

  return (
    <div className="w-full h-full flex justify-center items-center">
      {/* The Scatter Component */}
      <ImageScatter
        data={mockData}
        cardWidth={200}
        cardHeight={250}
      />
    </div>
  );
}
