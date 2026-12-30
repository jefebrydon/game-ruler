"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { GameCover } from "@/components/GameCover";
import type { HomeGame } from "@/types";

type HomeSearchProps = {
  games: HomeGame[];
};

export function HomeSearch({ games }: HomeSearchProps): React.ReactElement {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const term = query.trim().toLowerCase();
  const matches = games.filter((game) =>
    game.title.toLowerCase().includes(term)
  );

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    const match =
      matches.find((game) => game.title.toLowerCase() === term) ??
      (matches.length === 1 ? matches[0] : undefined);

    if (term && match) {
      router.push(`/games/${match.slug}`);
    } else {
      setIsOpen(true);
    }
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setIsOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setIsOpen(false);
      }}
      className="relative mt-8"
    >
      <div className="group relative rounded-3xl bg-[linear-gradient(90deg,#D2BB9A,#A48B64)] p-1 shadow-[0_24px_48px_-16px_rgba(41,37,36,0.35)] focus-within:bg-[linear-gradient(90deg,#A08151,#715936)]">
        <Image
          src="/passage-arrow.svg"
          alt=""
          width={32}
          height={28}
          className="absolute top-1/2 -left-11 -mt-3.5 -translate-x-2.5 opacity-0 transition-[opacity,translate] duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-focus-within:translate-x-0 group-focus-within:opacity-100 motion-reduce:transition-none max-[1223px]:hidden"
        />
        <div className="flex h-16 items-center gap-3 rounded-[20px] bg-white pr-1.5 pl-4">
          <Search
            aria-hidden="true"
            className="size-5 shrink-0 text-brass-400 max-[374px]:hidden"
          />
          <label htmlFor="find-game" className="sr-only">
            Find your game
          </label>
          <input
            id="find-game"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onClick={() => setIsOpen(true)}
            placeholder="Find your game"
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent text-[17px] text-stone-800 outline-none placeholder:text-stone-500"
          />
          <button
            type="submit"
            className="group/button mb-1 flex h-12 shrink-0 cursor-pointer items-center gap-2 rounded-[14px] bg-[linear-gradient(180deg,#8E7044,#715936)] pr-5 pl-2.5 text-[17px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_4px_0_#4A3413] transition-[translate,box-shadow] duration-120 ease-[cubic-bezier(.22,1,.36,1)] outline-offset-3 outline-brass-300 hover:bg-[linear-gradient(180deg,#836640,#61441A)] focus-visible:outline-3 active:translate-y-1 active:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_0_0_#4A3413] motion-reduce:transition-none"
          >
            <Image
              src="/Compass-Brass.png"
              loading="eager"
              alt=""
              width={30}
              height={30}
              className="transition-[rotate] duration-600 ease-[cubic-bezier(.22,1,.36,1)] group-hover/button:rotate-180 motion-reduce:transition-none"
            />
            Search
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          // Keep focus in the input so pressing a result doesn't close the list first
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 top-20 z-10 max-h-[372px] overflow-y-auto rounded-[14px] border border-stone-200 bg-white p-1.5 shadow-[0_16px_32px_rgba(41,37,36,0.12)]"
        >
          {matches.map((game) => (
            <Link
              key={game.id}
              href={`/games/${game.slug}`}
              className="group/result flex h-13 items-center gap-3 rounded-lg px-2.5 outline-none hover:bg-beige-100 focus-visible:bg-beige-100 focus-visible:ring-2 focus-visible:ring-brass-300 focus-visible:ring-inset"
            >
              <GameCover
                src={game.thumbnailUrl}
                sizes="36px"
                className="size-9 rounded-md"
              />
              <span className="truncate">{game.title}</span>
              <Image
                src="/passage-arrow.svg"
                alt=""
                width={22}
                height={20}
                className="ml-auto opacity-0 transition-opacity duration-150 group-hover/result:opacity-100 group-focus-visible/result:opacity-100 motion-reduce:transition-none"
              />
            </Link>
          ))}
          {matches.length === 0 && (
            <p role="status" className="px-2.5 py-3.5 text-stone-600">
              No rulebook with that name yet
            </p>
          )}
        </div>
      )}
    </form>
  );
}
