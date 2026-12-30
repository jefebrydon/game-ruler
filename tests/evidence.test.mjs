import { test } from "node:test";
import assert from "node:assert/strict";
import { verify, lookup, fullText } from "../src/lib/evidence.ts";
import { validPages } from "../src/lib/passages.ts";
const a = { text: "Take one card", x: 0.25, y: 0.4 };
const b = { text: "from the deck.", x: 0.25, y: 0.43 };
const pages = [[], [a, b]];
const result = {
  answer: "One.",
  evidence: [{ start: "2.1", end: "2.2", focus: "2.1" }],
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
    quote: "Take one card from the deck.",
  });
});
test("rejects invalid source ranges", () => {
  for (const [start, end] of [
    ["1.1", "1.1"],
    ["2.2", "2.1"],
    ["2.1", "2.3"],
    ["2.1.1", "2.1"],
    ["2.1", "3.1"],
  ]) {
    assert.equal(
      verify(pages, {
        answer: "Six",
        evidence: [{ start, end, focus: start }],
      }),
      null,
    );
  }
});
test("uses stored words and selects the precise item in a PDF list", () => {
  const list = [
    [
      { ...a, text: "Ê A Small Tree scores 1 point" },
      { ...b, text: "Ê A Large Tree scores 3 points" },
    ],
  ];
  const data = verify(list, {
    answer: "Three.",
    evidence: [{ start: "1.1", end: "1.2", focus: "1.2" }],
  });
  assert.deepEqual(data.citations, [
    {
      pageNumber: 1,
      x: b.x,
      y: b.y,
      quote: "A Small Tree scores 1 point A Large Tree scores 3 points",
    },
  ]);
  assert.equal(
    verify(list, {
      answer: "Three.",
      evidence: [{ start: "1.2", end: "1.2", focus: "1.1" }],
    }).citations[0].y,
    b.y,
  );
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
test("accepts a 12-line rule while bounding page spans and excerpt size", () => {
  const rows = Array.from({ length: 17 }, (_, i) => ({
    ...a,
    text: "Rule line " + i,
  }));
  const cite = (end) => ({
    answer: "Example",
    evidence: [{ start: "1.1", focus: "1.1", end }],
  });
  assert.match(
    verify([rows], cite("1.12")).citations[0].quote,
    /Rule line 11$/,
  );
  assert.equal(verify([rows], cite("1.17")), null);
  assert.equal(verify([[{ ...a, text: "x".repeat(901) }]], cite("1.1")), null);
});
