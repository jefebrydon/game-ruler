import { notFound } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { GamePageClient } from "@/components/GamePageClient";
import { Header } from "@/components/Header";

type PageProps = {
  searchParams: Promise<{ preview?: string }>;
  params: Promise<{ slug: string }>;
};

export default async function GamePage({
  params,
  searchParams,
}: PageProps): Promise<React.ReactElement> {
  const { slug } = await params;

  const supabase = createServerClient();

  // Fetch rulebook by slug
  const { data: rulebook, error } = await supabase
    .from("rulebooks")
    .select("id, slug, title, pdf_url, page_count, status, thumbnail_url")
    .eq("slug", slug)
    .single();

  if (error || !rulebook) {
    notFound();
  }

  // Handle non-ready states
  if (rulebook.status !== "ready") {
    return (
      <>
        <Header />
        <main className="flex min-h-screen flex-col items-center justify-center px-4">
          <div className="text-center">
            <h1 className="text-h2">{rulebook.title}</h1>
            <p className="mt-4 text-paragraph text-muted-foreground">
              {rulebook.status === "ingesting"
                ? "This rulebook is still being processed. Please check back shortly."
                : rulebook.status === "pending_ingest"
                  ? "This rulebook is queued for processing."
                  : "There was an error processing this rulebook."}
            </p>
          </div>
        </main>
      </>
    );
  }

  // Local design review: link directly to a real page.line without an API call.
  let preview;
  if (process.env.NODE_ENV === "development") {
    const id = (await searchParams).preview;
    if (typeof id === "string" && /^\d+\.\d+$/.test(id)) {
      const [pageNumber, line] = id.split(".").map(Number);
      const { data } = await supabase
        .from("rulebook_contexts")
        .select("pages")
        .eq("rulebook_id", rulebook.id)
        .single();
      const block = data?.pages[pageNumber - 1]?.[line - 1];
      if (block)
        preview = { pageNumber, x: block.x, y: block.y, quote: block.text };
    }
  }

  return (
    <>
      <Header />
      <main className="flex h-[calc(100dvh-64px)] flex-col">
        {/* Main content */}
        <GamePageClient
          preview={preview}
          rulebookId={rulebook.id}
          title={rulebook.title}
          pdfUrl={rulebook.pdf_url}
        />
      </main>
    </>
  );
}
