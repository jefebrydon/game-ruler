import Image from "next/image";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

type GameCoverProps = {
  src: string | null;
  sizes: string;
  /** Sizing and shape of the frame. Must set a width and height. */
  className?: string;
};

/** Decorative cover image. The game's title is always shown beside it. */
export function GameCover({
  src,
  sizes,
  className,
}: GameCoverProps): React.ReactElement {
  return (
    <span
      className={cn(
        "relative block shrink-0 overflow-hidden bg-stone-200",
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt=""
          fill
          sizes={sizes}
          className="object-cover object-[50%_12%]"
        />
      ) : (
        <BookOpen
          aria-hidden="true"
          className="absolute inset-0 m-auto size-1/2 text-stone-400"
        />
      )}
    </span>
  );
}
