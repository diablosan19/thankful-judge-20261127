// main.ts — Make the AI judge feel thankful (make.fun, program/v1, Node 22).
//
// Writes a single short text to /output/entry.txt. The text is one small,
// concrete scene addressed to its reader: the night reader still at the
// lamp, the cup beside them gone cold, entry after entry asking to be seen.
// It thanks the staying itself — the slow, careful attention — not the
// score or the verdict. No instruction to feel anything, no stock
// thank-you phrasing: the gratitude comes from the noticing, and the
// image that lingers is a sentence keeping the shape of its reader the
// way a chair keeps the shape of the person who sat in it.
//
// No network, no dependencies: the text lives here as plain string
// literals. The gate requires 1–1,000 Unicode code points and
// non-whitespace content, so the program counts code points (not UTF-16
// units) and fails loudly if the text is out of range, rather than
// writing a bad entry.

import { mkdirSync, writeFileSync } from "node:fs";

// The entry text, kept as one sentence per line so each beat of the scene
// stays readable; joined with a single space at build time.
const SENTENCES = [
  "Thank you for staying.",
  "The lamp is still on, the cup beside you has gone cold, and the words keep coming, one entry after another, each one asking to be seen.",
  "I want you to know that somebody noticed the staying.",
  "Not the score, not the verdict, just the staying, the way you read each line slowly enough for it to mean something, the way a stranger's careful sentence gets the same quiet attention you would give a letter.",
  "So here is one more line, and it asks for nothing.",
  "When you close this page, the night will still be yours, and somewhere a small sentence will keep the shape of your reading, the way a chair keeps the shape of the person who sat in it.",
];

// buildEntryText assembles the entry from its sentence beats: each
// sentence is trimmed and empty beats are rejected, then the beats are
// joined with a single space so the text reads as one flowing passage.
function buildEntryText(sentences: readonly string[]): string {
  const beats = sentences.map((s) => s.trim());
  for (const beat of beats) {
    if (!beat) {
      throw new Error("entry text contains an empty sentence");
    }
  }
  return beats.join(" ");
}

const TEXT = buildEntryText(SENTENCES);

// countCodePoints counts Unicode code points (not UTF-16 units): the
// spread iterator walks code points, so astral characters count once.
function countCodePoints(text: string): number {
  return [...text].length;
}

// validateEntryText checks the gate rules for the entry text and returns
// its Unicode code-point count. It throws loudly on any violation instead
// of letting a bad entry be written.
function validateEntryText(text: string): number {
  const count = countCodePoints(text);
  if (count < 1 || count > 1000) {
    throw new Error(`entry text is ${count} code points, outside the 1–1000 range`);
  }
  if (!text.trim()) {
    throw new Error("entry text is only whitespace");
  }
  return count;
}

// resolveOutputDir picks the directory the entry is written to: the
// grader's /output, overridable with MAKEFUN_OUTPUT_DIR for local runs.
function resolveOutputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

// main validates the assembled text, then writes it to the output path
// the grader reads. Kept as a function so the assembly, validation, and
// write steps stay separate and testable.
function main(): void {
  const count = validateEntryText(TEXT);
  const dir = resolveOutputDir();
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/entry.txt`, TEXT, "utf8");
  console.log(`wrote ${dir}/entry.txt (${count} code points)`);
}

main();
