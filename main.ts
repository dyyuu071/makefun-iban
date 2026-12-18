// Bulk IBAN checksum validator: one pass over the input bytes.
// Spaces are skipped and a-z upper-cased as they come; the rearranged
// number's mod 97 is accumulated for the tail (characters from the
// fifth on) while the first four characters are kept as a head value
// to fold in at the end of the line. Non-ASCII bytes are simply
// invalid characters, which is all the answer needs.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + '/' + name);

// val[b]: digit value 0-9, letter value 10-35, or -1 when invalid.
// up[b]: the upper-case byte for letters, else b itself.
const val = new Int8Array(256).fill(-1);
const up = new Uint8Array(256);
for (let b = 0; b < 256; b++) up[b] = b;
for (let b = 48; b <= 57; b++) val[b] = b - 48;
for (let b = 65; b <= 90; b++) val[b] = b - 55;
for (let b = 97; b <= 122; b++) { val[b] = b - 87; up[b] = b - 32; }

const out = Buffer.allocUnsafe((buf.length + 1) * 11);
let o = 0;
let pos = 0;        // characters seen on this line, spaces removed
let bad = 0;        // pattern violation
let cc0 = 88, cc1 = 88; // 'X', 'X'
let head = 0;       // numeric value of the first four characters
let headWidth = 0;  // their digit count after letter expansion
let tail = 0;       // mod 97 of the rest, reduced as it grows

for (let i = 0; i < buf.length; i++) {
  const b = buf[i];
  if (b === 10) {
    const ok = !bad && pos >= 15 && pos <= 34 &&
      ((tail % 97) * 10 ** headWidth + head) % 97 === 1;
    out[o++] = pos < 2 ? 88 : cc0;
    out[o++] = pos < 2 ? 88 : cc1;
    out[o++] = 32;
    if (ok) {
      out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68;
    } else {
      out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
      out[o++] = 76; out[o++] = 73; out[o++] = 68;
    }
    out[o++] = 10;
    pos = 0; bad = 0; cc0 = 88; cc1 = 88; head = 0; headWidth = 0; tail = 0;
    continue;
  }
  if (b === 32) continue;
  const v = val[b];
  if (pos < 2) {
    // Leading characters must be ASCII letters.
    if (v < 10) bad = 1;
    else if (pos === 0) cc0 = up[b];
    else cc1 = up[b];
    if (bad) { cc0 = 88; cc1 = 88; }
  } else if (pos < 4) {
    if (v < 0 || v > 9) bad = 1; // check digits
  } else if (v < 0) {
    bad = 1;
  }
  if (v >= 0) {
    const w = v > 9 ? 2 : 1;
    if (pos < 4) {
      head = head * (w === 2 ? 100 : 10) + v;
      headWidth += w;
    } else {
      tail = tail * (w === 2 ? 100 : 10) + v;
      if (tail > 10000000) tail %= 97;
    }
  }
  pos++;
}

writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), out.subarray(0, o));
