// Node 22.18+ with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
import { createClient } from "@supabase/supabase-js";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { extractPages, validPages } from "../src/lib/passages.ts";
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);
const { data: books } = await db
  .from("rulebooks")
  .select("id,title,pdf_url,page_count")
  .eq("status", "ready")
  .throwOnError();
for (const book of books) {
  if (new URL(book.pdf_url).origin !== process.env.NEXT_PUBLIC_SUPABASE_URL)
    throw Error("Unexpected origin");
  const res = await fetch(book.pdf_url);
  if (!res.ok) throw Error(String(res.status));
  const pdf = await getDocument({
    data: new Uint8Array(await res.arrayBuffer()),
    verbosity: 0,
  }).promise;
  const pages = await extractPages(pdf);
  await pdf.destroy();
  if (!validPages(pages) || pages.length !== book.page_count)
    throw Error(book.title);
  console.log(
    book.title,
    pages.length,
    pages.flat().length,
    pages
      .flat()
      .map((b) => b.text)
      .join(" ").length,
  );
  if (process.argv.includes("--write")) {
    const { data } = await db
      .from("rulebook_contexts")
      .upsert({ rulebook_id: book.id, pages })
      .select("pages")
      .single()
      .throwOnError();
    if (!validPages(data.pages) || data.pages.length !== pages.length)
      throw Error("Readback failed");
  }
}
