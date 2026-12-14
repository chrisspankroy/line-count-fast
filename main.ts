const fs = require('node:fs');

function main(): void {
  const din = process.env.MAKEFUN_INPUT_DIR ?? '/input';
  const dout = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  const name = fs.readdirSync(din)[0].slice(0, -3);
  // latin1: one character per byte, so string equality is byte equality -
  // BOM, CR, U+2028/2029/0085, VT and FF stay inside their lines untouched
  const text = fs.readFileSync(din + '/' + name + '.in').toString('latin1');
  let out: string;
  if (text.length === 0) {
    out = '0 0';
  } else {
    const lines = text.split('\n');
    // a final LF closes the last line and starts no new one
    if (text.endsWith('\n')) lines.pop();
    // a Map, not an object: __proto__, constructor and friends are plain lines here
    const m = new Map<string, number>();
    for (const s of lines) m.set(s, (m.get(s) ?? 0) + 1);
    let distinct = 0;
    let once = 0;
    for (const c of m.values()) {
      distinct++;
      if (c === 1) once++;
    }
    out = distinct + ' ' + once;
  }
  fs.writeFileSync(dout + '/' + name + '.out', out);
}

main();