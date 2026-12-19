// Generates an access code: 16 Crockford Base32 characters (80 random bits).
//   node tools/new-code.mjs              print a new code
//   node tools/new-code.mjs --save test  also store it in scenes/access-codes.json
//   node tools/new-code.mjs --save final (same, as the final code)
// The QR code on the card opens https://polaris-advent.vercel.app/#k=<code>.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CROCKFORD, formatCode } from '../site/js/crypto.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'scenes/access-codes.json');

// 10 random bytes = 80 bits = 16 groups of 5 bits.
const bytes = crypto.getRandomValues(new Uint8Array(10));
let bits = 0n;
for (const b of bytes) bits = (bits << 8n) | BigInt(b);
let code = '';
for (let i = 15; i >= 0; i--) code += CROCKFORD[Number((bits >> BigInt(i * 5)) & 31n)];

const pretty = formatCode(code);
console.log(`Access code: ${pretty}`);
console.log(`Card link:   https://polaris-advent.vercel.app/#k=${pretty}`);

const i = process.argv.indexOf('--save');
if (i !== -1) {
  const which = process.argv[i + 1];
  if (which !== 'test' && which !== 'final') {
    console.error('Use --save test or --save final');
    process.exit(1);
  }
  const codes = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  codes[which] = pretty;
  writeFileSync(file, JSON.stringify(codes, null, 2) + '\n');
  console.log(`Saved as the ${which} code in scenes/access-codes.json`);
}
