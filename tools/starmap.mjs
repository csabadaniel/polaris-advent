// Draws the star map picture for the first riddle.
//   node tools/starmap.mjs
// Reads scenes/starmap.json and writes scenes/art/starmap.svg. The picture is
// then embedded, encrypted, into the game file by tools/build.mjs.
//
// Projection: azimuthal equidistant around the north celestial pole, as seen
// looking north, rotated so the Big Dipper sits at the bottom.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = JSON.parse(readFileSync(join(root, 'scenes/starmap.json'), 'utf8'));

const WIDTH = 360;
const BOTTOM_RA = 186; // right ascension drawn straight below the pole

function project(ra, dec) {
  const r = 90 - dec;
  const t = ((ra - BOTTOM_RA - 90) * Math.PI) / 180;
  return [-r * Math.cos(t), -r * Math.sin(t)]; // mirrored: east is to the right when facing north
}

const LABEL = 15;
const CHAR = 12; // rough width of one bold label character, in picture units
const EDGE = 8;
const offsets = { n: [0, -LABEL, 'middle'], s: [0, LABEL + 13, 'middle'], e: [LABEL, 6, 'start'], w: [-LABEL, 6, 'end'] };
const radius = (mag) => Math.max(2.6, 8 - 1.4 * mag);

// Room each star needs around it for its tap ring and label.
const raw = src.stars.map((s) => project(s.ra, s.dec));
const pads = src.stars.map((s) => {
  const [dx, dy, anchor] = offsets[s.at || 'e'];
  const w = s.label.length * CHAR;
  const lx = anchor === 'start' ? dx : anchor === 'end' ? dx - w : dx - w / 2;
  const ring = 14;
  return {
    left: Math.max(ring, -lx), right: Math.max(ring, lx + w),
    top: Math.max(ring, -(dy - 16)), bottom: Math.max(ring, dy + 4),
  };
});

// Largest scale at which every star and label fits the width.
let scale = Infinity;
raw.forEach((a, i) => raw.forEach((b, j) => {
  if (b[0] > a[0]) scale = Math.min(scale, (WIDTH - 2 * EDGE - pads[i].left - pads[j].right) / (b[0] - a[0]));
}));
const minX = Math.min(...raw.map((p) => p[0]));
const minY = Math.min(...raw.map((p) => p[1]));
const offX = EDGE + Math.max(...raw.map((p, i) => pads[i].left - (p[0] - minX) * scale));
const offY = EDGE + Math.max(...raw.map((p, i) => pads[i].top - (p[1] - minY) * scale));
const place = ([x, y]) => [offX + (x - minX) * scale, offY + (y - minY) * scale];
const HEIGHT = Math.round(Math.max(...raw.map((p, i) => place(p)[1] + pads[i].bottom)) + EDGE);

// Small random background stars, from a fixed seed so rebuilds match.
let seed = 20261224;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const placed = raw.map(place);
const faint = [];
while (faint.length < 70) {
  const x = 6 + rand() * (WIDTH - 12);
  const y = 6 + rand() * (HEIGHT - 12);
  if (placed.every(([px, py]) => Math.hypot(px - x, py - y) > 34)) faint.push([x, y, 0.5 + rand() * 0.9]);
}

const f = (n) => n.toFixed(1);

let out = '';
out += `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="${src.alt}">\n`;
out += `<rect width="${WIDTH}" height="${HEIGHT}" rx="14" fill="#0a1226"/>\n`;
out += `<g fill="#9fb0d0">${faint.map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`).join('')}</g>\n`;
out += `<g class="trail-layer"></g>\n`;
out += `<g font-family="system-ui, sans-serif" font-weight="700" font-size="17" fill="#ffe9a8">\n`;
src.stars.forEach((s, i) => {
  const [x, y] = placed[i];
  const [dx, dy, anchor] = offsets[s.at || 'e'];
  const r = radius(s.mag);
  out += `<g class="dot" data-dot="${i}" data-x="${f(x)}" data-y="${f(y)}">`;
  out += `<circle class="hit" cx="${f(x)}" cy="${f(y)}" r="22" fill="transparent"/>`;
  out += `<circle class="ring" cx="${f(x)}" cy="${f(y)}" r="${f(r + 6)}" fill="none"/>`;
  out += `<circle class="star" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fff6d6"/>`;
  out += `<text x="${f(x + dx)}" y="${f(y + dy)}" text-anchor="${anchor}" stroke="#0a1226" stroke-width="4" paint-order="stroke">${s.label}</text>`;
  out += `</g>\n`;
});
out += `</g>\n</svg>\n`;

mkdirSync(join(root, 'scenes/art'), { recursive: true });
writeFileSync(join(root, 'scenes/art/starmap.svg'), out);
console.log(`Wrote scenes/art/starmap.svg (${WIDTH} x ${HEIGHT})`);
