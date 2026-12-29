"use client";

import { MaskedAvatars } from "@/components/ui/masked-avatars";

export function MaskedAvatarsDemo() {
    const avatars = [
        { avatar: "/play/scene3.svg", name: "Tyler" },
        { avatar: "/play/scene7.svg", name: "Dora" },
        { avatar: "/play/scene6.svg", name: "Johan" },
        { avatar: "/play/scene1.svg", name: "Vegeta" },
        { avatar: "/play/scene4.svg", name: "Robin" },
    ];

    return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden border-neutral-200 dark:border-[#222]">
            <MaskedAvatars avatars={avatars} />
        </div>
    );
}
