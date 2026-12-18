// Bulk IBAN checksum validator: one pass over the input bytes.
//
// Spaces are skipped and a-z upper-cased as they come; the rearranged
// number's mod 97 is accumulated for the tail (characters from the
// fifth on) while the first four characters are kept as a head value
// to fold in at the end of the line. Once a line is settled invalid
// (a pattern violation or a length past 34) the rest of it is skipped
// with a native indexOf for its LF instead of being scanned. A byte
// table gives each byte's numeric value (digit 0-9, letter 10-35,
// else -1) and upper-case form; non-ASCII bytes are invalid, which is
// all the answer needs.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + '/' + name);
const len = buf.length;

const val = new Int8Array(256).fill(-1);
const up = new Uint8Array(256);
for (let b = 0; b < 256; b++) up[b] = b;
for (let b = 48; b <= 57; b++) val[b] = b - 48;
for (let b = 65; b <= 90; b++) val[b] = b - 55;
for (let b = 97; b <= 122; b++) { val[b] = b - 87; up[b] = b - 32; }
const POW10 = [1, 10, 100, 1000, 10000, 100000, 1000000, 10000000, 100000000];

let out = Buffer.allocUnsafe(len + 11);
let o = 0;
let pos = 0;        // characters seen on this line, spaces removed
let bad = 0;        // pattern violation or length past 34
let cc0 = 88, cc1 = 88;
let head = 0;       // numeric value of the first four characters
let headWidth = 0;  // their digit count after letter expansion
let tail = 0;       // mod 97 of the rest, reduced as it grows

for (let i = 0; i < len; i++) {
  const b = buf[i];
  if (b > 32) {
    const v = val[b];
    if (pos < 2) {
      if (v < 10) bad = 1;
      else if (pos === 0) cc0 = up[b];
      else cc1 = up[b];
      if (bad) cc0 = cc1 = 88;
    } else if (pos < 4) {
      if (v < 0 || v > 9) bad = 1; // check digits
    } else if (v < 0) {
      bad = 1;
    }
    if (v >= 0 && !bad) {
      if (pos < 4) {
        head = head * (v > 9 ? 100 : 10) + v;
        headWidth += v > 9 ? 2 : 1;
      } else {
        tail = tail * (v > 9 ? 100 : 10) + v;
        if (tail > 10000000) tail %= 97;
      }
    }
    pos++;
    if (bad || pos > 34) {
      bad = 1;
      const lf = buf.indexOf(10, i);
      i = lf === -1 ? len : lf - 1; // the LF itself emits the answer
    }
    continue;
  }
  if (b === 32) continue;
  if (b !== 10) { // a control byte: an invalid character
    bad = 1;
    if (pos < 2) cc0 = cc1 = 88;
    pos++;
    const lf = buf.indexOf(10, i);
    i = lf === -1 ? len : lf - 1;
    continue;
  }
  if (o + 11 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2);
    out.copy(bigger);
    out = bigger;
  }
  const ok = !bad && pos >= 15 && pos <= 34 &&
    ((tail % 97) * POW10[headWidth] + head) % 97 === 1;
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
}

writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), out.subarray(0, o));
