import { SharedTooltipAvatars } from "@/components/ui/shared-tooltip-avatars";

const demoAvatars = [
  {
    id: "1",
    name: "Sarah Chen",
    image: "/play/scene2.svg",
  },
  {
    id: "2",
    name: "Marcus Johnson",
    image: "/play/scene4.svg",
  },
  {
    id: "3",
    name: "Emma Wilson",
    image: "/play/scene6.svg",
  },
  {
    id: "4",
    name: "David Park",
    image: "/play/scene1.svg",
  },
  {
    id: "5",
    name: "Lisa Anderson",
    image: "/play/scene2.svg",
  },
];

export function SharedTooltipAvatarsDemo() {
  return (
    <div className="flex w-full h-[300px] flex-col items-center justify-center">
      <SharedTooltipAvatars items={demoAvatars} />
    </div>
  );
}

export default SharedTooltipAvatarsDemo;
