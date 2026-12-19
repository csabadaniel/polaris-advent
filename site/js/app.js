// POLARIS game engine. Loads the encrypted game file, opens stages with the
// card's access code and the players' answers, and renders screens from the
// decrypted data. Holds no story content: see scenes/ and docs/SECURITY.md.

import * as C from './crypto.js';
import { UI } from './strings.js';

const STORE_KEY = 'polaris-advent';
const app = document.getElementById('app');

// --- Saved progress: localStorage, falling back to memory ----------------

const store = (() => {
  let memory = null;
  let ls = null;
  try {
    localStorage.setItem(`${STORE_KEY}-test`, '1');
    localStorage.removeItem(`${STORE_KEY}-test`);
    ls = localStorage;
  } catch {}
  return {
    load() {
      try {
        const text = memory ?? ls?.getItem(STORE_KEY);
        return text ? JSON.parse(text) : {};
      } catch {
        return {};
      }
    },
    save(value) {
      memory = JSON.stringify(value);
      try {
        ls?.setItem(STORE_KEY, memory);
      } catch {}
    },
    clear() {
      memory = null;
      try {
        ls?.removeItem(STORE_KEY);
      } catch {}
    },
  };
})();

let state = store.load();
let game = null; // the encrypted game file
let screens = []; // unlocked screens in play order: { stageId, screen }
let stageContent = new Map();

const save = () => store.save(state);

function freshState(code) {
  return { code, build: game?.build, keys: {}, pos: 0, hints: {}, marks: {} };
}

// --- Small DOM helpers ----------------------------------------------------

function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (k === 'class') node.className = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(child));
  }
  return node;
}

function show(...nodes) {
  app.replaceChildren(...nodes);
  window.scrollTo(0, 0);
  const heading = app.querySelector('h1, h2');
  if (heading) {
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
}

const brand = () =>
  h('header', { class: 'brand' }, h('span', { class: 'brand-star', 'aria-hidden': 'true' }, '✦'), ' POLARIS');

const paragraphs = (text = []) => text.map((p) => h('p', {}, p));

function picture(image) {
  if (image.svg) {
    const box = h('div', { class: 'art' });
    box.innerHTML = image.svg; // trusted: comes from our own encrypted game file
    const svg = box.querySelector('svg');
    if (svg && image.alt) svg.setAttribute('aria-label', image.alt);
    return box;
  }
  return h('img', { src: image.src, alt: image.alt, class: 'pic' });
}

// --- Start-up -------------------------------------------------------------

async function main() {
  const hash = location.hash;
  if (hash === '#reset') return reset();
  if (hash.startsWith('#k=')) {
    const code = C.normalizeCode(decodeURIComponent(hash.slice(3)));
    history.replaceState(null, '', location.pathname + location.search);
    if (code && code !== state.code) {
      state = { code };
      save();
    }
  }
  if (!window.isSecureContext || !globalThis.crypto?.subtle) return showLanding(UI.insecure, true);
  if (hash === '#bench') return bench();

  try {
    const res = await fetch('game.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    game = await res.json();
  } catch {
    return showLanding(UI.loadError, true);
  }

  if (state.code) {
    showChecking();
    if (await openGame(state.code)) return render();
    const wrong = state.code;
    state = {};
    save();
    return showLanding(UI.codeWrong, false, C.formatCode(wrong));
  }
  showLanding();
}

function reset() {
  history.replaceState(null, '', location.pathname + location.search);
  if (window.confirm(UI.resetConfirm)) {
    store.clear();
    state = {};
    stageContent = new Map();
  }
  // The card link and #reset also work when typed into an open page.
window.addEventListener('hashchange', () => {
  if (location.hash === '#reset' || location.hash.startsWith('#k=') || location.hash === '#bench') main();
});

main();
}

// --- Landing page: asks for the access code -------------------------------

function showLanding(message, blocked = false, value = '') {
  const input = h('input', {
    id: 'code',
    name: 'code',
    autocomplete: 'off',
    autocapitalize: 'characters',
    spellcheck: 'false',
    placeholder: UI.codePlaceholder,
    value,
    'aria-describedby': 'code-help',
  });
  const error = h('p', { class: 'error', role: 'alert' }, message || '');
  const button = h('button', { type: 'submit', class: 'primary' }, UI.enter);

  const form = h(
    'form',
    {
      class: 'code-form',
      onsubmit: async (e) => {
        e.preventDefault();
        const code = C.normalizeCode(input.value);
        if (!code) {
          error.textContent = UI.codeInvalid;
          return;
        }
        button.disabled = input.disabled = true;
        button.textContent = UI.checking;
        error.textContent = '';
        if (await openGame(code)) return render();
        button.disabled = input.disabled = false;
        button.textContent = UI.enter;
        error.textContent = UI.codeWrong;
      },
    },
    h('label', { for: 'code' }, UI.codeLabel),
    input,
    h('p', { id: 'code-help', class: 'help' }, UI.codeHelp),
    button,
    error,
  );

  show(
    h(
      'main',
      { class: 'landing' },
      h('div', { class: 'big-star', 'aria-hidden': 'true' }, '✦'),
      h('h1', {}, 'POLARIS'),
      h('p', { class: 'sub' }, UI.subtitle),
      h('p', { class: 'tagline' }, UI.tagline),
      blocked ? error : form,
    ),
  );
}

function showChecking() {
  show(
    h(
      'main',
      { class: 'landing' },
      h('div', { class: 'big-star', 'aria-hidden': 'true' }, '✦'),
      h('h1', {}, 'POLARIS'),
      h('p', { class: 'status', role: 'status' }, UI.checking),
    ),
  );
}

// --- Opening the game -----------------------------------------------------

async function openGame(code) {
  let firstKey;
  try {
    const wrapKey = await C.startKey(code, C.fromB64(game.salt), game.iterations);
    firstKey = await C.open(wrapKey, game.start.box, C.aad.start);
  } catch {
    return false;
  }
  // A new build has new stage keys, so progress from an older one is dropped.
  if (state.code !== code || state.build !== game.build) {
    state = freshState(code);
    stageContent = new Map();
  }
  state.keys[game.start.stage] = C.toB64(firstKey);
  save();
  await loadStages();
  return true;
}

const stageEntry = (id) => game.stages.find((s) => s.id === id);

async function loadStages() {
  screens = [];
  let id = game.start.stage;
  while (id && state.keys[id]) {
    const entry = stageEntry(id);
    if (!stageContent.has(id)) {
      try {
        const key = await C.contentKey(C.fromB64(state.keys[id]));
        stageContent.set(id, C.decodeJson(await C.open(key, entry.box, C.aad.content(id))));
      } catch {
        delete state.keys[id];
        break;
      }
    }
    for (const screen of stageContent.get(id).screens) screens.push({ stageId: id, screen });
    id = entry.gate?.next;
  }
  state.pos = Math.min(Math.max(0, state.pos || 0), screens.length - 1);
  save();
}

// Tries an answer at the riddle of stageId. Returns true if it opened the
// next stage.
async function tryAnswer(stageId, answer) {
  const entry = stageEntry(stageId);
  const w = await C.gateKey(C.fromB64(state.keys[stageId]), stageId, answer, game.iterations);
  for (const box of entry.gate.boxes) {
    try {
      const next = await C.open(w, box, C.aad.gate(stageId));
      state.keys[entry.gate.next] = C.toB64(next);
      save();
      return true;
    } catch {}
  }
  return false;
}

const isSolved = (stageId) => {
  const next = stageEntry(stageId).gate?.next;
  return Boolean(next && state.keys[next]);
};

// --- Screens --------------------------------------------------------------

function go(pos) {
  state.pos = pos;
  save();
  render();
}

function render() {
  const { stageId, screen } = screens[state.pos];
  const view =
    screen.type === 'riddle' ? riddleScreen(stageId, screen)
    : screen.type === 'message' ? messageScreen(screen)
    : storyScreen(screen);
  show(brand(), view);
}

function nav(nextLabel, onNext) {
  return h(
    'nav',
    { class: 'nav' },
    state.pos > 0 ? h('button', { class: 'secondary', onclick: () => go(state.pos - 1) }, `‹ ${UI.back}`) : h('span'),
    onNext ? h('button', { class: 'primary', onclick: onNext }, `${nextLabel || UI.next} ›`) : null,
  );
}

const hasNext = () => state.pos < screens.length - 1;

function storyScreen(screen) {
  return h(
    'main',
    { class: 'screen story' },
    screen.art === 'signal' ? h('div', { class: 'signal', 'aria-hidden': 'true' }, h('span', {}, '✦')) : null,
    h('h2', {}, screen.title),
    paragraphs(screen.text),
    screen.images ? h('div', { class: 'pics' }, screen.images.map(picture)) : null,
    screen.image ? picture(screen.image) : null,
    nav(screen.button, hasNext() ? () => go(state.pos + 1) : null),
  );
}

function messageScreen(screen) {
  return h(
    'main',
    { class: 'screen message' },
    h('div', { class: 'letter' }, h('h2', {}, screen.title), paragraphs(screen.text), screen.signature ? h('p', { class: 'signature' }, screen.signature) : null),
    screen.footer ? h('p', { class: 'footer' }, h('span', { 'aria-hidden': 'true' }, '✦ '), screen.footer, h('span', { 'aria-hidden': 'true' }, ' ✦')) : null,
    nav(screen.button, hasNext() ? () => go(state.pos + 1) : null),
  );
}

function riddleScreen(stageId, screen) {
  const solved = isSolved(stageId);
  const image = screen.image ? picture(screen.image) : null;
  const tools = image ? markable(stageId, image) : null;

  const hints = screen.hints || [];
  const shown = Math.min(state.hints[stageId] || 0, hints.length);
  const hintList = h(
    'div',
    { class: 'hints', 'aria-live': 'polite' },
    hints.slice(0, shown).map((text, i) => h('div', { class: 'hint' }, h('strong', {}, UI.hintTitle(i + 1)), h('p', {}, text))),
  );
  const hintButton =
    !solved && shown < hints.length
      ? h('button', {
          class: 'secondary hint-button',
          onclick: () => {
            state.hints[stageId] = shown + 1;
            save();
            render();
            app.querySelector('.hint:last-child')?.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
          },
        }, UI.hintAsk(shown + 1, hints.length))
      : null;

  let answerBox;
  if (solved) {
    answerBox = h('p', { class: 'solved' }, `✓ ${UI.solved}`);
  } else {
    const input = h('input', { id: 'answer', name: 'answer', autocomplete: 'off', spellcheck: 'false', autocapitalize: 'none' });
    const message = h('p', { class: 'error', role: 'alert' });
    const button = h('button', { type: 'submit', class: 'primary' }, UI.answerSubmit);
    answerBox = h(
      'form',
      {
        class: 'answer',
        onsubmit: async (e) => {
          e.preventDefault();
          if (!C.normalizeAnswer(input.value)) {
            message.textContent = UI.answerEmpty;
            return;
          }
          button.disabled = input.disabled = true;
          button.textContent = UI.checking;
          message.textContent = '';
          const right = await tryAnswer(stageId, input.value);
          if (right) {
            message.className = 'success';
            message.textContent = UI.answerRight;
            await loadStages();
            setTimeout(() => go(state.pos + 1), reducedMotion() ? 400 : 900);
            return;
          }
          button.disabled = input.disabled = false;
          button.textContent = UI.answerSubmit;
          message.textContent = UI.answerWrong;
          input.classList.remove('shake');
          void input.offsetWidth; // restart the animation
          input.classList.add('shake');
          input.focus();
        },
      },
      h('label', { for: 'answer' }, screen.prompt),
      h('div', { class: 'answer-row' }, input, button),
      message,
    );
  }

  return h(
    'main',
    { class: 'screen riddle' },
    h('h2', {}, screen.title),
    paragraphs(screen.text),
    image,
    tools,
    answerBox,
    hintList,
    hintButton,
    nav(null, solved && hasNext() ? () => go(state.pos + 1) : null),
  );
}

// Pictures can mark elements with data-dot (plus data-x and data-y for their
// centre). Tapping them draws a trail in the order tapped; tapping a marked
// one takes it and everything after it off the trail.
function markable(stageId, box) {
  const svg = box.querySelector('svg');
  const dots = svg ? [...svg.querySelectorAll('[data-dot]')] : [];
  if (!dots.length) return null;

  const ns = 'http://www.w3.org/2000/svg';
  let layer = svg.querySelector('.trail-layer');
  if (!layer) {
    layer = document.createElementNS(ns, 'g');
    svg.prepend(layer);
  }
  const trail = document.createElementNS(ns, 'polyline');
  trail.setAttribute('class', 'trail');
  layer.append(trail);

  const clear = h('button', { type: 'button', class: 'link' }, UI.clearMarks);
  const byId = new Map(dots.map((d) => [d.dataset.dot, d]));

  const draw = () => {
    const marks = (state.marks[stageId] ||= []);
    dots.forEach((d) => {
      const on = marks.includes(d.dataset.dot);
      d.classList.toggle('on', on);
      d.setAttribute('aria-pressed', String(on));
    });
    trail.setAttribute('points', marks.map((id) => `${byId.get(id)?.dataset.x},${byId.get(id)?.dataset.y}`).join(' '));
    clear.hidden = !marks.length;
  };

  const toggle = (dot) => {
    const marks = (state.marks[stageId] ||= []);
    const i = marks.indexOf(dot.dataset.dot);
    if (i === -1) marks.push(dot.dataset.dot);
    else marks.splice(i);
    save();
    draw();
  };

  dots.forEach((d) => {
    d.setAttribute('tabindex', '0');
    d.setAttribute('role', 'button');
    d.setAttribute('aria-label', d.textContent.trim());
    d.addEventListener('click', () => toggle(d));
    d.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle(d);
      }
    });
  });
  clear.addEventListener('click', () => {
    state.marks[stageId] = [];
    save();
    draw();
  });
  draw();
  return h('div', { class: 'art-tools' }, clear);
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- #bench: measures one PBKDF2 run on this device ------------------------

async function bench() {
  const result = h('p', { class: 'status', role: 'status' }, UI.benchRunning);
  show(h('main', { class: 'landing' }, h('h1', {}, UI.benchTitle), result));
  const iterations = 600000;
  const times = [];
  for (let i = 0; i < 3; i++) {
    const t = performance.now();
    await C.pbkdf2('benchmark', C.randomBytes(16), iterations);
    times.push(Math.round(performance.now() - t));
  }
  result.textContent = UI.benchResult(iterations, times.join(' / '));
}

// The card link and #reset also work when typed into an open page.
window.addEventListener('hashchange', () => {
  if (location.hash === '#reset' || location.hash.startsWith('#k=') || location.hash === '#bench') main();
});

main();
