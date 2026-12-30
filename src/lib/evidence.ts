import type { Citation, Pages } from "./passages";

export type Answer = { answer: string; citations: Citation[] };
type Evidence = { id: string; quote: string };
export type Result = { answer: string; evidence: Evidence[] };

export function fullText(pages: Pages): string {
  return JSON.stringify(
    pages.map((page, p) => ({
      page: p + 1,
      lines: page.map((b, i) => [`${p + 1}.${i + 1}`, b.text]),
    })),
  );
}

const normalize = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/-\s+/g, "")
    .replace(/\s+/g, " ")
    .trim();

// Only accept text present at the specified source. The model never supplies
// screen coordinates. A repeated passage on one page gets a page-only link.
export function verify(pages: Pages, result: Result): Answer | null {
  if (!result.evidence.length)
    return { answer: "I couldn’t find that in this rulebook.", citations: [] };
  if (!result.answer.trim() || result.evidence.length > 4) return null;
  const citations: Citation[] = [];
  for (const { id, quote } of result.evidence) {
    if (!/^[1-9]\d*\.[1-9]\d*$/.test(id)) return null;
    const [pageNumber, line] = id.split(".").map(Number);
    const page = pages[pageNumber - 1];
    const q = normalize(quote);
    if (!page?.[line - 1] || q.length < 8 || q.length > 450) return null;
    const matches = page.filter((b, i) => {
      const text = normalize(
        page
          .slice(i, i + 8)
          .map((t) => t.text)
          .join(" "),
      );
      const start = text.indexOf(q);
      return start >= 0 && start < normalize(b.text).length;
    });
    const source = page[line - 1];
    if (!matches.includes(source)) return null;
    const location = matches.length === 1 ? { x: source.x, y: source.y } : {};
    citations.push({ pageNumber, quote, ...location });
  }
  return { answer: result.answer, citations };
}

// When generation is unavailable, show exact source lines only. Never send
// these results to a model or present a search match as a ruling.
export function lookup(pages: Pages, question: string): Answer {
  const words = (s: string) =>
    (s.toLowerCase().match(/[a-z]{3,}/g) ?? [])
      .map((w) => w.replace(/s$/, ""))
      .filter(
        (w) =>
          !/^(the|and|what|how|many|doe|each|can|are|you|your|with|from|for|when|who|where|which|that|thi|there|have|get|may|should|would|could|into|about|any|why|during|will)$/.test(
            w,
          ),
      );
  const terms = [...new Set(words(question))];
  const lines = pages.flatMap((page, p) =>
    page.map((b, i) => ({ b, p, i, tokens: new Set(words(b.text)) })),
  );
  const weights = terms.map((t) =>
    Math.log(
      (lines.length + 1) / (1 + lines.filter((l) => l.tokens.has(t)).length),
    ),
  );
  const ranked = lines
    .map((l) => {
      const hits = terms.filter((t) => l.tokens.has(t)).length;
      const score =
        terms.reduce((s, t, j) => s + (l.tokens.has(t) ? weights[j] : 0), 0) +
        (/how many/i.test(question) &&
        /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(
          l.b.text,
        )
          ? 2
          : 0);
      return { ...l, hits, score };
    })
    .filter((l) => l.hits >= Math.min(2, terms.length) && l.hits > 0)
    .sort((a, b) => b.score - a.score);
  const citations: Citation[] = [];
  for (const { b, p, i } of ranked) {
    if (
      citations.some(
        (c) => c.pageNumber === p && Math.abs((c.y ?? 0) - b.y) < 0.055,
      )
    )
      continue;
    const next = pages[p][i + 1];
    const continuation =
      next &&
      !/[.!?]$/.test(b.text) &&
      Math.abs(next.x - b.x) < 0.09 &&
      next.y > b.y &&
      next.y - b.y < 0.04
        ? " " + next.text
        : "";
    citations.push({
      pageNumber: p + 1,
      x: b.x,
      y: b.y,
      quote: (b.text + continuation).split(/(?<=[.!?])\s+(?=[A-Z])/)[0],
    });
    if (citations.length === 3) break;
  }
  return {
    answer: citations.length
      ? "AI answers are unavailable. These are keyword matches from the rulebook."
      : "AI answers are unavailable. No matching passages found. Try a term from the rulebook.",
    citations,
  };
}
