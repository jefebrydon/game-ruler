"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { GameCover } from "@/components/GameCover";
import { cn } from "@/lib/utils";
import type { HomeGame } from "@/types";

type GamePickerProps = {
  games: HomeGame[];
};

/** Up to this many games fit in one column beside the large cover. */
const SINGLE_COLUMN_MAX = 9;

/** List of games beside one large cover that follows the pointer or focus. */
export function GamePicker({ games }: GamePickerProps): React.ReactElement {
  const [activeId, setActiveId] = useState(games[0]?.id);
  const isShort = games.length <= SINGLE_COLUMN_MAX;

  return (
    <div className="items-start gap-8 min-[761px]:grid min-[761px]:grid-cols-[minmax(0,1fr)_340px] min-[1101px]:grid-cols-[minmax(0,1fr)_440px] min-[1101px]:gap-12">
      <ul
        className={cn(
          "-mx-2 min-[761px]:mr-0 min-[761px]:-ml-3",
          isShort
            ? "min-[1101px]:grid min-[1101px]:min-h-[440px]"
            : "gap-6 min-[1101px]:columns-2"
        )}
      >
        {games.map((game) => {
          const isActive = game.id === activeId;
          return (
            <li key={game.id} className="break-inside-avoid">
              <Link
                href={`/games/${game.slug}`}
                onFocus={() => setActiveId(game.id)}
                // Ignore moves caused by the page scrolling under a still pointer
                onMouseMove={(e) => {
                  if (e.movementX || e.movementY) setActiveId(game.id);
                }}
                className={cn(
                  "flex h-18 items-center gap-3 rounded-[10px] px-2 outline-brass-300 transition-colors duration-150 focus-visible:outline-3 motion-reduce:transition-none min-[761px]:h-20 min-[761px]:gap-4 min-[761px]:px-3",
                  isShort && "min-[1101px]:h-full min-[1101px]:min-h-26",
                  isActive &&
                    "min-[761px]:bg-white min-[761px]:shadow-[0_0_0_1px_#EBE8E6,0_1px_3px_rgba(41,37,36,0.08)]"
                )}
              >
                <GameCover
                  src={game.thumbnailUrl}
                  sizes="(min-width: 761px) 88px, 56px"
                  className={cn(
                    "size-14 rounded-[10px] min-[761px]:size-16",
                    isShort && "min-[1101px]:size-22 min-[1101px]:rounded-xl"
                  )}
                />
                <span className="min-w-0">
                  <span className="block truncate font-heading text-[19px] min-[761px]:line-clamp-2 min-[761px]:whitespace-normal leading-6 font-medium">
                    {game.title}
                  </span>
                  {game.sampleQuestion && (
                    <span className="block text-sm leading-5 text-stone-600 min-[761px]:hidden">
                      {game.sampleQuestion}
                    </span>
                  )}
                </span>
                <Image
                  src="/passage-arrow.svg"
                  alt=""
                  width={28}
                  height={25}
                  className={cn(
                    "ml-auto w-6 shrink-0 transition-[opacity,translate] duration-200 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none min-[761px]:w-7",
                    !isActive &&
                      "min-[761px]:-translate-x-2 min-[761px]:opacity-0"
                  )}
                />
              </Link>
            </li>
          );
        })}
      </ul>

      <div
        aria-hidden="true"
        className="sticky top-6 hidden h-[340px] overflow-hidden rounded-2xl bg-[#1C1917] text-white shadow-[0_12px_32px_rgba(41,37,36,0.2)] min-[761px]:block min-[1101px]:h-[440px]"
      >
        {games.map((game) => (
          <div
            key={game.id}
            className={cn(
              "absolute inset-0 transition-opacity duration-250 motion-reduce:transition-none",
              game.id === activeId ? "opacity-100" : "opacity-0"
            )}
          >
            <GameCover
              src={game.thumbnailUrl}
              sizes="440px"
              className="size-full bg-transparent"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_48%,rgba(0,0,0,0.6)_72%,rgba(0,0,0,0.9)_100%)]" />
            <div className="absolute inset-x-6 bottom-5.5">
              <p className="font-heading text-[30px] leading-9 font-medium">
                {game.title}
              </p>
              {game.sampleQuestion && (
                <p className="mt-1 leading-6 text-beige-100">
                  {game.sampleQuestion}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
