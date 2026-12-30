import Link from "next/link";
import { ExampleStrip } from "@/components/ExampleStrip";
import { GamePicker } from "@/components/GamePicker";
import { HomeHero } from "@/components/HomeHero";
import { getSampleQuestion } from "@/lib/sample-questions";
import { createServerClient } from "@/lib/supabase/server";
import type { HomeGame } from "@/types";

export default async function HomePage(): Promise<React.ReactElement> {
  const supabase = createServerClient();

  const { data: rulebooks, error } = await supabase
    .from("rulebooks")
    .select("id, slug, title, thumbnail_url")
    .eq("status", "ready")
    .order("title", { ascending: true });

  // This page is prerendered: failing keeps an empty list from being published
  if (error) {
    console.error("Failed to fetch rulebooks:", error);
    throw new Error("Failed to load games");
  }

  const games: HomeGame[] = (rulebooks ?? []).map((rulebook) => ({
    id: rulebook.id,
    slug: rulebook.slug,
    title: rulebook.title,
    thumbnailUrl: rulebook.thumbnail_url,
    sampleQuestion: getSampleQuestion(rulebook.title),
  }));

  const ticketToRide = games.find((game) => game.title === "Ticket to Ride");

  return (
    <main className="overflow-x-clip">
      <HomeHero games={games} />
      <ExampleStrip coverUrl={ticketToRide?.thumbnailUrl ?? null} />

      <section
        id="board-games"
        className="mx-auto max-w-[1200px] scroll-mt-6 px-5 pt-16 pb-20 min-[901px]:px-8"
      >
        <h2 className="mb-6 font-heading text-[32px] leading-10 font-medium">
          Board games
        </h2>

        {games.length > 0 ? (
          <GamePicker games={games} />
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 p-12 text-center">
            <p className="text-stone-600">
              No rulebooks have been uploaded yet.
            </p>
            <Link
              href="/upload"
              className="mt-4 inline-block text-sm text-primary underline-offset-4 hover:underline"
            >
              Upload the first one
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
