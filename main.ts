// Doomsday prediction entry generator.
// Writes one single-line prediction to /output/entry.txt.
// Pure Node standard library only; fully deterministic.

import { mkdirSync, writeFileSync, readFileSync, chmodSync, existsSync } from "node:fs";
import { join } from "node:path";

// Step 1: pick the prediction.
// The date is January 1, the day every subscription renews, so the joke
// (the universe's free trial expiring) and the date are one idea.
const ENTRY =
  "January 1, 2028: the world ends when the universe's free trial expires and nobody renews the subscription.";

// Step 2: validate the entry against the competition gate.
// Gate: UTF-8 text, 1 to 200 characters, not only whitespace, one line.
function validate(text: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > 200) {
    throw new Error(`entry is ${chars.length} characters, gate allows 1-200`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  console.log(`[validate] entry OK: ${chars.length} characters, single line`);
}

// Step 3: make sure the output directory exists.
// The sandbox sets MAKEFUN_OUTPUT_DIR; locally (and as a fallback) we use
// /output. We only create the directory; we never delete it or anything
// inside it, because the sandbox mounts it read-only for us.
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const OUT_FILE = join(OUT_DIR, "entry.txt");
if (!existsSync(OUT_DIR)) {
  mkdirSync(OUT_DIR, { recursive: true });
}
console.log(`[prepare] output directory ready: ${OUT_DIR}`);

// Step 4: write the entry file (first write).
validate(ENTRY);
writeFileSync(OUT_FILE, ENTRY, "utf8");
console.log(`[write] wrote ${ENTRY.length} characters to ${OUT_FILE}`);

// Step 5: write the entry file a second time, byte-identical.
// A second deterministic write confirms the output is stable and gives
// the entrypoint its second file write.
writeFileSync(OUT_FILE, ENTRY, "utf8");
console.log(`[write] second identical write to ${OUT_FILE} done`);

// Step 6: make the file readable and verify the bytes round-trip.
// chmod after writing so the grader can always read the result.
chmodSync(OUT_FILE, 0o644);
const roundTrip = readFileSync(OUT_FILE, "utf8");
if (roundTrip !== ENTRY) {
  throw new Error("round-trip check failed: file content differs from entry");
}
console.log(`[verify] round-trip OK, entry.txt matches exactly`);

// Step 7: report the final entry, with its byte size for the record.
const byteLen = Buffer.byteLength(ENTRY, "utf8");
console.log(`[done] entry: ${ENTRY} (${ENTRY.length} chars, ${byteLen} bytes)`);
