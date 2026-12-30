import { createServerClient } from "@/lib/supabase/server";

export async function checkLibrary(): Promise<void> {
  const db = createServerClient();
  const { data: game } = await db
    .from("rulebooks")
    .select("slug")
    .eq("status", "ready")
    .order("title")
    .limit(1)
    .single()
    .throwOnError();

  const { data: book } = await db
    .from("rulebooks")
    .select("id, pdf_url, thumbnail_url")
    .eq("slug", game.slug)
    .single()
    .throwOnError();

  if (!book.pdf_url || !book.thumbnail_url) {
    throw new Error("Missing rulebook assets");
  }

  await db
    .from("rulebook_contexts")
    .select("rulebook_id")
    .eq("rulebook_id", book.id)
    .limit(1)
    .single()
    .throwOnError();

  const cover = new URL(book.thumbnail_url);
  if (cover.origin !== process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !cover.pathname.startsWith("/storage/v1/object/public/rulebooks/")) {
    throw new Error("Unexpected cover URL");
  }
  const response = await fetch(cover, {
    method: "HEAD",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok || !response.headers.get("content-type")?.startsWith("image/")) {
    throw new Error(`Cover unavailable (HTTP ${response.status})`);
  }
}
