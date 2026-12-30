import type { Citation, Pages } from "./passages";

export type Answer = { answer: string; citations: Citation[] };
type Evidence = { start: string; end: string; focus: string };
export type Result = { answer: string; evidence: Evidence[] };

// This PDF font maps its list bullet to Ê. Only strip it at a line
// boundary, never remove numbers, operators or embedded game symbols.
function clean(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/^\s*(?:Ê|•|▪)\s+/u, "")
    .trim();
}

export function fullText(pages: Pages): string {
  return JSON.stringify(
    pages.map((page, p) => ({
      page: p + 1,
      lines: page.map((b, i) => [`${p + 1}.${i + 1}`, clean(b.text)]),
    })),
  );
}

function excerpt(page: Pages[number], first: number, count: number): string {
  return page
    .slice(first, first + count)
    .map((b) => clean(b.text))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

// Luna selects inclusive source ranges. Only the PDF supplies displayed words
// and positions, so a transcription difference cannot invent or lose a quote.
export function verify(pages: Pages, result: Result): Answer | null {
  if (!result.evidence.length)
    return { answer: "I couldn’t find that in this rulebook.", citations: [] };
  if (!result.answer.trim() || result.evidence.length > 4) return null;
  const citations: Citation[] = [];
  for (const { start, end, focus } of result.evidence) {
    const pattern = /^[1-9]\d*\.[1-9]\d*$/;
    if (!pattern.test(start) || !pattern.test(end)) return null;
    const [pageNumber, first] = start.split(".").map(Number);
    const [lastPage, last] = end.split(".").map(Number);
    const page = pages[pageNumber - 1];
    const count = last - first + 1;
    if (lastPage !== pageNumber || count < 1 || count > 16 || !page?.[last - 1])
      return null;
    const quote = excerpt(page, first - 1, count);
    if (!quote || quote.length > 900) return null;
    // A range can include an entire list. Anchor the dot to the relevant
    // entry when the focus ID is inside the verified range.
    const [focusPage, focusLine] = focus.split(".").map(Number);
    const source =
      pattern.test(focus) &&
      focusPage === pageNumber &&
      focusLine >= first &&
      focusLine <= last
        ? page[focusLine - 1]
        : page[first - 1];
    if (!clean(source.text)) return null;
    const ambiguous = page.some(
      (_, i) =>
        i !== first - 1 &&
        i + count <= page.length &&
        excerpt(page, i, count) === quote,
    );
    const location = ambiguous ? {} : { x: source.x, y: source.y };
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
