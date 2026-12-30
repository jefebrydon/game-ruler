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
      <div className="group relative flex h-15 items-center gap-3 rounded-[14px] border border-stone-300 bg-white pr-2 pl-4 shadow-[0_1px_2px_rgba(41,37,36,0.05)] transition-[border-color,box-shadow] duration-150 focus-within:border-brass-400 focus-within:shadow-[0_0_0_3px_rgba(160,129,81,0.28)] hover:border-brass-300 focus-within:hover:border-brass-400 motion-reduce:transition-none">
        <Image
          src="/passage-arrow.svg"
          alt=""
          width={32}
          height={28}
          className="absolute top-1/2 -left-11 -mt-3.5 -translate-x-2.5 opacity-0 transition-[opacity,translate] duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-focus-within:translate-x-0 group-focus-within:opacity-100 motion-reduce:transition-none max-[1223px]:hidden"
        />
        <Search aria-hidden="true" className="size-5 shrink-0 text-brass-400" />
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
          className="h-11 cursor-pointer rounded-lg bg-brass-400 px-5 font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] transition-[background-color,scale] duration-150 outline-offset-3 outline-brass-300 hover:bg-brass-450 focus-visible:outline-3 active:scale-[0.98] motion-reduce:transition-none"
        >
          Search
        </button>
      </div>

      {isOpen && (
        <div
          // Keep focus in the input so pressing a result doesn't close the list first
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 top-[68px] z-10 max-h-[372px] overflow-y-auto rounded-[14px] border border-stone-200 bg-white p-1.5 shadow-[0_16px_32px_rgba(41,37,36,0.12)]"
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
