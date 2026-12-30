"use client";

import { TeamRevealGrid, type TeamRevealMember } from "@/components/ui/team-reveal-grid";

const TEAM: readonly TeamRevealMember[] = [
  {
    id: "subh",
    name: "Aizen",
    role: "Web3 Lead",
    expertise: "Mastermind architect. Controls grand protocol vision and high-speed execution.",
    image: "/play/scene2.svg",
  },
  {
    id: "narsi",
    name: "Batman",
    role: "Infrastructure Engineer",
    expertise: "Infrastructure sentinel. Operates in the dark to guarantee zero downtime.",
    image: "/play/scene3.svg",
  },
  {
    id: "ashwani",
    name: "Johan",
    role: "Backend Engineer",
    expertise: "Backend architect. Builds silent, ultra-precise distributed database systems.",
    image: "/play/scene3.svg",
  },
  {
    id: "ujjwal",
    name: "Shinji",
    role: "AI/ML Engineer",
    expertise: "Inverted AI engineer. Flips complex neural models and pipelines inside out.",
    image: "/play/scene0.svg",
  },
  {
    id: "naman",
    name: "Kaname",
    role: "AI Platform Engineer",
    expertise: "DevOps specialist. Monitors cloud telemetry and logs without needing to look.",
    image: "/play/scene3.svg",
  },
  {
    id: "ashutoshx7",
    name: "Ashutoshx7",
    role: "Design Engineer",
    expertise: "UI/UX craftsman. Shapes expressive design systems with bold aesthetics.",
    image: "/play/scene5.svg",
  },
];

export function TeamRevealGridDemo() {
  return (
    <div className="w-full max-w-full overflow-x-hidden rounded-xl p-2 sm:p-4">
      <TeamRevealGrid
        members={TEAM}
        className="py-2 md:py-6"
      />
    </div>
  );
}

export default TeamRevealGridDemo;
