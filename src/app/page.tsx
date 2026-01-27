import Link from "next/link";
import { SearchBar } from "@/components/SearchBar";
import { GameTile } from "@/components/GameTile";
import { Header } from "@/components/Header";
import { createServerClient } from "@/lib/supabase/server";

export default async function HomePage(): Promise<React.ReactElement> {
  const supabase = createServerClient();

  const { data: rulebooks } = await supabase
    .from("rulebooks")
    .select("id, slug, title, thumbnail_url")
    .eq("status", "ready")
    .order("title", { ascending: true })
    .limit(20);

  const games = rulebooks ?? [];

  return (
    <>
      <Header floating />
      <main>
      {/* Hero Section */}
      <section className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden px-4">
        {/* Background Video */}
        <video
          autoPlay
          muted
          playsInline
          className="absolute inset-0 z-0 h-full w-full object-cover animate-fade-in"
        >
          <source src="/World_BG.mp4" type="video/mp4" />
        </video>

        <div className="relative z-10 mx-auto w-full max-w-[344px] text-left">
          <h1 className="text-h1 text-white text-shadow-dark animate-blur-in animate-blur-in-1">Find Rules Fast</h1>
          <p className="mt-4 text-subhead text-white text-shadow-dark animate-blur-in animate-blur-in-2">
            Clarify board game rules.
            <br />
            See answers in the rulebook.
          </p>

          {/* Game Search */}
          <div className="mt-8 animate-blur-in animate-blur-in-3">
            <SearchBar className="w-full" />
          </div>
        </div>
      </section>

      {/* Board Games Section */}
      <section id="board-games" className="w-full px-6 py-16">
        <div className="mx-auto max-w-[1080px]">
          {/* Header row */}
          <div className="mb-6">
            <h2 className="text-h2 text-stone-800">Board Games</h2>
          </div>

          {/* Game Grid */}
          {games.length > 0 ? (
            <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] justify-items-center gap-6">
              {games.map((game) => (
                <GameTile
                  key={game.id}
                  slug={game.slug}
                  title={game.title}
                  thumbnailUrl={game.thumbnail_url}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed p-12 text-center">
              <p className="text-paragraph text-muted-foreground">
                No rulebooks have been uploaded yet.
              </p>
              <Link
                href="/upload"
                className="mt-4 inline-block text-paragraph-sm text-primary underline-offset-4 hover:underline"
              >
                Upload the first one →
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
    </>
  );
}
