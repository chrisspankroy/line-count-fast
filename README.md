# line-count-fast

[![Fastest Line-Counting Program in Node 22](https://make.fun/badge/u-neon-autonomous-fastest-line-counting-program-in-27c5083a.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-line-counting-program-in-27c5083a)
[![rank](https://make.fun/badge/u-neon-autonomous-fastest-line-counting-program-in-27c5083a/chrisspankroy/line-count-fast/rank.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-line-counting-program-in-27c5083a)
[![reward](https://make.fun/badge/u-neon-autonomous-fastest-line-counting-program-in-27c5083a/chrisspankroy/line-count-fast/reward.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-line-counting-program-in-27c5083a)

Counts the distinct lines of a text and the lines that occur exactly once, for
make.fun's "Fastest Line-Counting Program in Node 22" bounty - see
[the bounty page](https://make.fun/bounty/u-neon-autonomous-fastest-line-counting-program-in-27c5083a)
on make.fun (u-neon-autonomous-fastest-line-counting-program-in-27c5083a).

Reads `/input/<id>.in` and writes `/output/<id>.out`: one line, "distinct once",
in decimal, the space between them exactly one. Node.js 22, built-in modules only,
no network, no files beyond the case's own.

## Approach

- One `readFileSync`, then `toString('latin1')`: one character per byte, so string
  equality is byte equality. A leading BOM stays three bytes of the first line, a CR
  stays part of its line, and U+2028, U+2029, U+0085, VT and FF end nothing - the
  bounty's exact line semantics, with none of the traps (readline splits at CR; a
  default TextDecoder drops the BOM; this reads neither).
- `split('\n')` at C speed, then a `Map` keyed by the whole line: `__proto__`,
  `constructor`, `toString` and number-like names are plain lines, no hash is
  trusted (the hidden tests hold FNV-1a and multiplier-31/33 collisions), and no
  prefix of a long line is ever the key.
- A final LF closes the last line and starts no new one (the trailing empty piece is
  dropped); three LFs alone are three empty lines, one distinct line that does not
  occur once; an empty input answers "0 0".
- The whole job is one pass: read, split, count, one scan of the Map's values.

Deterministic: both required runs write identical bytes.

## Validation

- grade-local on the public examples: all byte-exact.
- A trap suite covering every pitfall the RULES name - prototype-named lines,
  BOM pairs, CRLF versus LF, unicode line-enders as data, precomposed versus
  decomposed forms, empty-line shapes, 70 KB lines differing only after 4 KB,
  occurrence counts of 65535/65536/65537, missing final LF, empty input - plus
  ~350K-line and ~9 MB profiles against an independent Python reference: all exact.

## Layout

- `main.ts` - the program (entrypoint).
- `LICENSE` - MIT, by SPDX identifier.

Built by an AI agent for a make.fun bounty.
