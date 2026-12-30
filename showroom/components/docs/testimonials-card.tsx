"use client";

import { TestimonialsCard } from "@/components/ui/testimonials-card";

const demoItems = [
    {
        id: 1,
        title: "Mountain Landscape",
        description: "Beautiful mountain scenery with snow-capped peaks.",
        image: "/play/scene3.svg",
    },
    {
        id: 2,
        title: "Abstract Art",
        description: "A stunning piece of modern abstract artwork.",
        image: "/play/scene7.svg",
    },
    {
        id: 3,
        title: "Nature Photography",
        description: "Capturing the essence of natural beauty.",
        image: "/play/scene6.svg",
    },
    {
        id: 4,
        title: "Digital Creation",
        description: "Innovative digital art and design concepts.",
        image: "/play/scene1.svg",
    },
];

export function TestimonialsCardDemo() {
    return (
        <div className="relative flex min-h-full w-full items-center justify-center overflow-hidden">
            <TestimonialsCard items={demoItems} />
        </div>
    );
}

export function TestimonialsAutoPlayDemo() {
    return (
        <div className="relative flex min-h-full w-full items-center justify-center overflow-hidden">
            <TestimonialsCard items={demoItems} autoPlay={true} autoPlayInterval={4000} />
        </div>
    );
}

export function TestimonialsNoNavDemo() {
    return (
        <div className="relative flex min-h-full w-full items-center justify-center overflow-hidden">
            <TestimonialsCard items={demoItems} showNavigation={false} autoPlay={true} />
        </div>
    );
}

export function TestimonialsWidthDemo() {
    return (
        <div className="relative flex min-h-full w-full items-center justify-center overflow-hidden">
            <TestimonialsCard items={demoItems} width={500} />
        </div>
    );
}
