import { ImageRevealList, ImageRevealListItem } from "@/components/ui/image-reveal-list";

const demoItems: ImageRevealListItem[] = [
  {
    id: "1",
    title: "The Great Gatsby",
    subtitle: "F. Scott Fitzgerald",
    image: "/play/scene3.svg",
    number: "01",
  },
  {
    id: "2",
    title: "To Kill a Mockingbird",
    subtitle: "Harper Lee",
    image: "/play/scene4.svg",
    number: "02",
  },
  {
    id: "3",
    title: "1984",
    subtitle: "George Orwell",
    image: "/play/scene1.svg",
    number: "03",
  },
  {
    id: "4",
    title: "Pride and Prejudice",
    subtitle: "Jane Austen",
    image: "/play/scene4.svg",
    number: "04",
  },
];

export function ImageRevealListDemo() {
  return (
    <div className="w-full min-h-[500px] flex flex-col items-center justify-center relative p-8 overflow-hidden">
      {/* Subtle grid background to match the original design */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-50 dark:opacity-20"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 0, 0, 0.04) 1px, transparent 1px)`,
          backgroundSize: '32px 32px'
        }}
      />
      
      {/* For dark mode grid variant */}
      <div 
        className="absolute inset-0 pointer-events-none hidden dark:block opacity-10"
        style={{
          backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)`,
          backgroundSize: '32px 32px'
        }}
      />

      <div className="relative z-10 w-full max-w-[500px] flex flex-col items-center">
        <ImageRevealList items={demoItems} className="mb-8 pl-[100px] sm:pl-0" />
      </div>
    </div>
  );
}

export default ImageRevealListDemo;
