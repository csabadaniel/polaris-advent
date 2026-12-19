// Encrypts the game source in scenes/ into site/game.json.
//   node tools/build.mjs          build with the test access code
//   node tools/build.mjs --final  build with the final access code
// Codes come from scenes/access-codes.json (see tools/new-code.mjs).
// After writing, the build plays the game file through with the code and
// every accepted answer, and checks that a wrong answer is refused.
// See docs/SECURITY.md for the design and docs/ADDING-A-SCENE.md for usage.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from '../site/js/crypto.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'));

const which = process.argv.includes('--final') ? 'final' : 'test';
const codes = readJson('scenes/access-codes.json');
const code = C.normalizeCode(codes[which] || '');
if (!code) fail(`No valid ${which} access code in scenes/access-codes.json (run: node tools/new-code.mjs --save ${which})`);

const source = readJson('scenes/game.json');
const iterations = source.iterations || 600000;
const stages = source.stages;

function fail(message) {
  console.error(`Build failed: ${message}`);
  process.exit(1);
}

// --- Check the source and turn it into stage content ----------------------

const SCREEN_TYPES = ['story', 'riddle', 'message'];

function prepareImage(image, where) {
  if (image.file) {
    const svg = readFileSync(join(root, 'scenes', image.file), 'utf8');
    if (!svg.trimStart().startsWith('<svg')) fail(`${where}: ${image.file} is not an SVG file`);
    return { svg: svg.trim(), alt: image.alt || '' };
  }
  if (image.src) return { src: image.src, alt: image.alt || '' };
  fail(`${where}: an image needs "file" (embedded, encrypted) or "src" (a public file in site/)`);
}

if (!Array.isArray(stages) || stages.length < 2) fail('the game needs at least two stages (a riddle and the outro)');

const built = stages.map((stage, i) => {
  const id = `s${i + 1}`; // opaque ids: stage names stay in the source
  const where = `stage ${i + 1} (${stage.name || id})`;
  const last = i === stages.length - 1;
  const riddles = stage.screens.filter((s) => s.type === 'riddle');
  if (!last && riddles.length !== 1) fail(`${where}: every stage but the last needs exactly one riddle`);
  if (last && riddles.length) fail(`${where}: the last stage is the ending and has no riddle`);
  if (!last && riddles[0] !== stage.screens.at(-1)) fail(`${where}: the riddle must be the stage's last screen`);
  const answers = last ? [] : stage.answers || [];
  if (!last && !answers.length) fail(`${where}: no accepted answers`);
  for (const a of answers) if (!C.normalizeAnswer(a)) fail(`${where}: answer "${a}" is empty once normalised`);

  const screens = stage.screens.map((screen, j) => {
    if (!SCREEN_TYPES.includes(screen.type)) fail(`${where}, screen ${j + 1}: unknown type "${screen.type}"`);
    const out = { ...screen };
    if (screen.image) out.image = prepareImage(screen.image, `${where}, screen ${j + 1}`);
    if (screen.images) out.images = screen.images.map((im) => prepareImage(im, `${where}, screen ${j + 1}`));
    return out;
  });
  return { id, key: C.randomBytes(32), screens, answers, where };
});

// --- Encrypt -------------------------------------------------------------

const salt = C.randomBytes(16);
const game = {
  format: 1,
  build: C.toB64(C.randomBytes(9)),
  iterations,
  salt: C.toB64(salt),
  start: { stage: built[0].id, box: await C.seal(await C.startKey(code, salt, iterations), built[0].key, C.aad.start) },
  stages: [],
};

for (const [i, stage] of built.entries()) {
  const entry = { id: stage.id };
  entry.box = await C.seal(await C.contentKey(stage.key), C.encodeJson({ screens: stage.screens }), C.aad.content(stage.id));
  const next = built[i + 1];
  if (next) {
    // Variants that normalise to the same text need only one box.
    const variants = [...new Set(stage.answers.map(C.normalizeAnswer))];
    entry.gate = { next: next.id, boxes: [] };
    for (const answer of variants) {
      const w = await C.gateKey(stage.key, stage.id, answer, iterations);
      entry.gate.boxes.push(await C.seal(w, next.key, C.aad.gate(stage.id)));
    }
  }
  game.stages.push(entry);
}

writeFileSync(join(root, 'site/game.json'), JSON.stringify(game) + '\n');

// --- Play it through -----------------------------------------------------

async function tryGate(entry, key, answer) {
  const w = await C.gateKey(key, entry.id, answer, game.iterations);
  for (const box of entry.gate.boxes) {
    try {
      return await C.open(w, box, C.aad.gate(entry.id));
    } catch {}
  }
  return null;
}

let key = await C.open(await C.startKey(code, C.fromB64(game.salt), game.iterations), game.start.box, C.aad.start);
for (const [i, entry] of game.stages.entries()) {
  const content = C.decodeJson(await C.open(await C.contentKey(key), entry.box, C.aad.content(entry.id)));
  if (content.screens.length !== built[i].screens.length) fail(`${built[i].where}: content does not decrypt`);
  if (!entry.gate) break;
  if (await tryGate(entry, key, 'nem ez a jelszo')) fail(`${built[i].where}: a wrong answer opened the gate`);
  let nextKey = null;
  for (const answer of stages[i].answers) {
    nextKey = await tryGate(entry, key, answer);
    if (!nextKey) fail(`${built[i].where}: answer "${answer}" does not open the gate`);
  }
  key = nextKey;
}

const size = (JSON.stringify(game).length / 1024).toFixed(1);
console.log(`Built site/game.json with the ${which} access code ${C.formatCode(code)}`);
console.log(`${built.length} stages, ${iterations} PBKDF2 iterations, ${size} KiB; play-through check passed.`);
