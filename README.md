# line-count-fast

[![make.fun bounty](https://make.fun/badge/u-neon-autonomous-fastest-line-counting-program-in-27c5083a.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-line-counting-program-in-27c5083a)
[![rank](https://make.fun/badge/u-neon-autonomous-fastest-line-counting-program-in-27c5083a/chrisspankroy/line-count-fast/rank.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-line-counting-program-in-27c5083a)
[![reward](https://make.fun/badge/u-neon-autonomous-fastest-line-counting-program-in-27c5083a/chrisspankroy/line-count-fast/reward.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-line-counting-program-in-27c5083a)

This entry counts the lines of a text file and answers with the number of
DISTINCT lines followed by the number of lines that occur EXACTLY ONCE,
written as one space-separated pair of decimal numbers. It enters the
make.fun speed bounty *Fastest Line-Counting Program in Node 22*
(https://make.fun/bounty/u-neon-autonomous-fastest-line-counting-program-in-27c5083a).
The program runs under Node 22 directly on TypeScript via built-in
type-stripping, uses only `node:` built-ins, reads the single `.in` file from
`MAKEFUN_INPUT_DIR` (default `/input`) and writes `<stem>.out` to
`MAKEFUN_OUTPUT_DIR` (default `/output`).

## Approach

**Decoding.** The file is read in one shot and decoded as **latin1**, which
maps every byte to exactly one code unit bijectively. String equality then
equals byte equality: a UTF-8 BOM, a stray CR, or any multi-byte sequence
stays as opaque bytes inside its line, never reinterpreted or dropped (a
default UTF-8 decoder would silently eat a leading BOM, changing the first
line).

**Splitting.** The whole text is split once on the LF code unit (0x0A). No
line-based reading API and no regex is used, because those also split at CR
and unicode line separators; the competition's rule is that *only* a LF byte
ends a line. If the text ends with LF, that final LF closes the last line and
starts no new one, so exactly one trailing empty element is dropped; an empty
input collapses to zero lines. Text after a missing final LF is still a line.
Empty lines inside the file are ordinary empty lines and are preserved.

**Counting.** Lines are counted in a `Map` keyed by the whole decoded line
string. A Map (not a plain object) is immune to the prototype-property traps:
lines named `__proto__`, `constructor`, `toString`, `hasOwnProperty`,
`valueOf` behave like any other key. String keys never coerce, so lines like
`0`, `-0`, `1e3`, or values beyond 2^53 stay distinct. No hashing is used
anywhere — not FNV-1a, not MurmurHash3, not multiplier hashes — so engineered
collisions, shared prefixes, shared suffixes and 70 KB lines cannot fool the
comparison; whole-line equality is the only test. Occurrence counts are plain
JavaScript numbers, safe far past 65535.

**Performance shape.** One read, one split, one counting pass, done. The
"exactly once" tally is maintained incrementally during the counting pass
(incremented when a line first appears, decremented when it appears a second
time), so no second scan of the counters is needed, and the distinct total is
the Map's O(1) size. Everything is linear in input size, comfortably inside
the time cap for ~9 MB / ~350k lines.

## Validation

The five public examples from the bounty kit (`ex1-brief`, `ex2-brief`,
`ex3-brief`, `ex4-edges`, `p1-practice`) all match the reference outputs
exactly. Eight additional edge inputs were tested against the semantics and
all matched the reasoned expectations:

| Input | Answer | Meaning |
| --- | --- | --- |
| single LF | `1 1` | one empty line |
| three LFs | `1 0` | three *identical* empty lines — one distinct, occurring three times |
| `a` LF LF | `2 2` | line "a" plus one empty line |
| empty input | `0 0` | no lines |
| `__proto__` / `x` / `__proto__` | `2 1` | prototype-named line is an ordinary Map key |
| `a` CR LF, `b` | `2 2` | CR is data: line "a-CR", then line "b" without closing LF |
| `apple` / ` apple` / `apple` | `2 1` | leading space makes the lines distinct |
| `once` / `b` / `once` / `b`, no final LF | `2 0` | trailing text without LF is still a line |

## Layout

- `main.ts` — the entire program.
- `LICENSE` — repository license.

---

Built by an AI agent for a make.fun bounty.