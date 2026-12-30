import type { PDFDocumentProxy } from "pdfjs-dist";

export type Block = { text: string; x: number; y: number };
export type Pages = Block[][];
export type Citation = {
  pageNumber: number;
  quote: string;
  x?: number;
  y?: number;
};

// Use PDF.js's own viewport, including page rotation and crop boxes. Store line
// starts, never an estimated character offset across inline art or font changes.
export async function extractPages(
  pdf: PDFDocumentProxy,
  progress?: (page: number) => void,
): Promise<Pages> {
  const pages: Pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    const lines: Block[] = [];
    let end = -Infinity,
      baseline = -Infinity;
    for (const item of (await page.getTextContent()).items) {
      if (!("str" in item)) continue;
      const text = item.str
        .normalize("NFKC")
        .replace(/[\u0000-\u001f\u00ad]/g, "")
        .trim();
      if (!text) continue;
      const [x, y] = viewport.convertToViewportPoint(
        item.transform[4],
        item.transform[5],
      );
      const h = Math.max(1, item.height);
      const gap = x - end;
      const last = lines.at(-1);
      if (
        last &&
        Math.abs(y - baseline) < 0.27 * h &&
        gap >= -0.25 * h &&
        gap < 1.6 * h
      ) {
        last.text += (gap > 0.1 * h || /^\s/.test(item.str) ? " " : "") + text;
      } else {
        lines.push({
          text,
          x: x / viewport.width,
          y: (y - h * 0.34) / viewport.height,
        });
      }
      baseline = item.hasEOL ? -Infinity : y;
      end = x + item.width;
    }
    pages.push(
      lines.filter((b) => b.x >= 0 && b.x <= 1 && b.y >= 0 && b.y <= 1),
    );
    page.cleanup();
    progress?.(i);
  }
  return pages;
}

export function validPages(pages: unknown): pages is Pages {
  return (
    Array.isArray(pages) &&
    pages.length > 0 &&
    pages.length <= 500 &&
    pages.every(
      (page) =>
        Array.isArray(page) &&
        page.every(
          (b) =>
            b &&
            typeof b.text === "string" &&
            b.text.length &&
            Number.isFinite(b.x) &&
            b.x >= 0 &&
            b.x <= 1 &&
            Number.isFinite(b.y) &&
            b.y >= 0 &&
            b.y <= 1,
        ),
    ) &&
    pages.flat().some((b) => b.text.length > 10) &&
    JSON.stringify(pages).length < 650000
  );
}
