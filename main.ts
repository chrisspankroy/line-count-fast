/**
 * Fastest line-counting program for Node 22 (make.fun speed bounty).
 *
 * Contract: read the single .in file in MAKEFUN_INPUT_DIR (default /input),
 * write "<distinct lines> <lines occurring exactly once>" to a .out file with
 * the same stem in MAKEFUN_OUTPUT_DIR (default /output).
 *
 * Line semantics: a line ends only at the LF byte (0x0A). CR and all unicode
 * "separator" code points are ordinary data. A final LF closes the last line
 * without starting a new one; text after the last LF is still a line.
 *
 * Design: decode the whole file as latin1 so every byte becomes exactly one
 * code unit — string equality then equals byte equality (BOMs, CRs and UTF-8
 * sequences stay untouched inside their lines). Split once on the single LF
 * code unit (no unicode line-boundary magic, unlike readline). Count in a Map
 * keyed by the whole line string: prototype-named lines like "__proto__" are
 * safe, numeric-looking lines never coerce, and no hashing means no collisions.
 */

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Exactly one input file, named *.in.
const name = readdirSync(inputDir).find((n) => n.endsWith(".in"));
if (name === undefined) {
  throw new Error(`no .in file found in ${inputDir}`);
}
const stem = name.slice(0, -3);

// One read, decoded as latin1: one code unit per byte, bijectively.
const text = readFileSync(join(inputDir, name), "latin1");

// One split on the LF code unit only. Drop exactly one trailing empty
// element when it represents "no line": that is the case when the text ends
// with LF (the final LF closes the last line, starting no new one) or when
// the input is empty. Empty lines elsewhere in the file are real lines and
// are kept untouched.
const lines = text.split("\n");
if (text === "" || text.endsWith("\n")) lines.pop();

// One counting pass, tracking "exactly once" incrementally so no second scan
// of the counters is needed. Map keyed by the full line string: prototype-safe,
// no numeric coercion, no hashing. Occurrence counts are plain numbers.
const counts = new Map<string, number>();
let once = 0;
for (const line of lines) {
  const n = counts.get(line);
  if (n === undefined) {
    counts.set(line, 1);
    once++;
  } else {
    counts.set(line, n + 1);
    if (n === 1) once--; // second occurrence: no longer a singleton
  }
}
const distinct = counts.size;

writeFileSync(join(outputDir, stem + ".out"), `${distinct} ${once}\n`, "latin1");