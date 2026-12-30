import { test } from "node:test";
import assert from "node:assert/strict";
import { verify, lookup, fullText } from "../src/lib/evidence.ts";
import { validPages } from "../src/lib/passages.ts";
const a = { text: "Take one card", x: 0.25, y: 0.4 };
const b = { text: "from the deck.", x: 0.25, y: 0.43 };
const pages = [[], [a, b]];
const result = {
  answer: "One.",
  evidence: [{ id: "2.1", quote: "Take one card from the deck." }],
};
test("sends every page, including empty pages, without exposing coordinates", () => {
  assert.deepEqual(JSON.parse(fullText(pages)), [
    { page: 1, lines: [] },
    {
      page: 2,
      lines: [
        ["2.1", a.text],
        ["2.2", b.text],
      ],
    },
  ]);
});
test("anchors verified multi-line text to the first line", () => {
  assert.deepEqual(verify(pages, result).citations[0], {
    pageNumber: 2,
    x: a.x,
    y: a.y,
    quote: result.evidence[0].quote,
  });
});
test("rejects invented quotes, wrong lines and pages", () => {
  for (const [id, quote] of [
    ["1.1", a.text],
    ["2.2", a.text],
    ["2.1", "Take six cards"],
    ["2.1.1", a.text],
  ]) {
    assert.equal(
      verify(pages, { answer: "Six", evidence: [{ id, quote }] }),
      null,
    );
  }
});
test("repeated passages get page-only navigation", () => {
  assert.equal(verify([[], [a, b, a, b]], result).citations[0].x, undefined);
});
test("do not display unsupported generated answers", () => {
  assert.doesNotMatch(
    verify(pages, { answer: "Six", evidence: [] }).answer,
    /Six/,
  );
  assert.equal(lookup(pages, "What about dinosaurs?").citations.length, 0);
  assert.equal(lookup(pages, "take card").citations[0].pageNumber, 2);
});
test("reject invalid coordinates and empty documents", () => {
  assert(validPages(pages));
  assert(!validPages([[]]));
  assert(!validPages([[{ ...a, y: -1 }]]));
});
