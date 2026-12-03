// Guide page (#/guide, old #/help redirects here). A drawn phone first asks which phone and OS
// version the visitor has (a small menu on its screen), then plays the matching demo
// (js/guide-mockup.js). Left column: the answers so far, then the demo's steps. Stacked on mobile.
// No innerHTML, no storage, no external hosts. Detection runs in the browser only.
import { h, setTitle, pageHead } from '../util.js';
import { createPhone, startLive } from '../guide-mockup.js';

export const BRANDS = [
  { key: 'iphone', label: 'iPhone' },
  { key: 'samsung', label: 'Samsung' },
  { key: 'xiaomi', label: 'Xiaomi / Redmi / POCO' },
  { key: 'other', label: 'Other Android' },
];
// Brands that had their own entry before: their phones and old links now get Other Android (stock Android).
const FOLDED = new Set(['pixel', 'oppo', 'realme', 'vivo', 'honor', 'huawei']);

const LABEL = Object.fromEntries(BRANDS.map((b) => [b.key, b.label]));

// Model prefix table, checked in order. Model strings come from
// navigator.userAgentData.getHighEntropyValues(['model']) or the old UA string.
const MODEL_RULES = [
  [/^(SM-|Samsung)/i, 'samsung'],
  [/^(Redmi|POCO|Xiaomi|Mi\s)/i, 'xiaomi'],
  [/^2[2-5]\d{2}[A-Z0-9]+$/i, 'xiaomi'],
];

/** Brand key for a model string, or null. */
export function brandFromModel(model) {
  const m = String(model || '').trim();
  if (!m) return null;
  for (const [re, key] of MODEL_RULES) if (re.test(m)) return key;
  return null;
}

/**
 * Guess the visitor's phone brand. Nothing is stored or sent.
 * @returns {Promise<{brand: string|null, source: string, platform: 'ios'|'android'|'desktop'}>}
 */
export async function detectBrand() {
  let ua = '';
  try { ua = navigator.userAgent || ''; } catch { ua = ''; }

  if (/iPhone/.test(ua)) return { brand: 'iphone', source: 'your browser', platform: 'ios' };

  if (/Android/i.test(ua)) {
    let model = '';
    try {
      const data = await navigator.userAgentData?.getHighEntropyValues?.(['model']);
      model = data?.model || '';
    } catch { model = ''; }
    const fromModel = brandFromModel(model);
    if (fromModel) return { brand: fromModel, source: 'your phone model', platform: 'android' };

    // Fallback for browsers without userAgentData: the model may still be in the UA string.
    const m = ua.match(/Android\s[\d.]+;\s*([^;)]+?)\s*(?:Build\/|\))/);
    const uaModel = m ? m[1].trim() : '';
    const fromUa = brandFromModel(uaModel);
    if (fromUa) return { brand: fromUa, source: 'your phone model', platform: 'android' };

    // A real model that is neither Samsung nor Xiaomi: stock Android is the closest demo. Chrome's reduced
    // UA string says "K" instead of the model, which tells us nothing.
    if ((model && model !== 'K') || (uaModel && uaModel !== 'K')) return { brand: 'other', source: 'your phone model', platform: 'android' };
    return { brand: null, source: 'android', platform: 'android' };
  }

  return { brand: null, source: 'desktop', platform: 'desktop' };
}

/* ------------------------------------------------------------------ guide data */

// Brands with a drawn demo (js/guide-mockup.js), and the tabs that switch between their demos.
const CHAPTERS = {
  // Tab order follows the setup sequence: check the version, update it, then the alerts.
  iphone: [['check', 'Check iOS version'], ['update', 'Update iOS'], ['alerts', 'Check alerts']],
  samsung: [['check', 'Check Android version'], ['update', 'Update Android'], ['alerts', 'Check alerts']],
  xiaomi: [['check', 'Check Android version'], ['update', 'Update Android'], ['alerts', 'Check alerts']],
  other: [['check', 'Check Android version'], ['update', 'Update Android'], ['alerts', 'Check alerts']],
};
// Shown under the phone's name for demos drawn from a generic OS rather than the visitor's own make.
const DEMO_NOTE = { other: 'Shown on stock Android. Your phone maker may name or place these menus differently. Huawei phones need EMUI 16 or later.' };
// Menu paths for brands without a demo (none at the moment). Not yet checked on a device.
const PATHS = {};
const MODELS = [
  { id: 'm11', label: 'iPhone 11 series or later' },
  { id: 'se', label: 'iPhone SE (2020) or later' },
  { id: 'old', label: 'iPhone XS or older' },
];
// MCMC preliminary minimums.
const osName = (brand) => (brand === 'iphone' ? 'iOS' : 'Android');
const osMin = (brand) => (brand === 'iphone' ? 'iOS 27.2' : 'Android 12');

/* ------------------------------------------------------------------ the questions */

// path: the answers so far, e.g. ['apple', 'm11'] or ['android', 'samsung'].
const brandOf = (p) => (p[0] === 'apple' ? (p[1] && p[1] !== 'old' ? 'iphone' : null) : p[0] === 'android' ? p[1] || null : null);
const atOsQuestion = (p) => p.length === 2 && !!CHAPTERS[brandOf(p)];

/** The question the phone shows for a path. `ask` names it in the left column. */
function screenFor(p) {
  if (!p.length) {
    return {
      ask: 'Phone', q: 'Which phone do you have?', sub: 'Tap your answer to start the demo.',
      rows: [{ id: 'apple', label: 'Apple', sub: 'iPhone' }, { id: 'android', label: 'Android', sub: 'Samsung, Xiaomi and others' }],
    };
  }
  if (p[0] === 'apple' && p.length === 1) {
    return { ask: 'Model', q: 'Which iPhone?', sub: 'It’s in Settings → General → About → Model Name.', rows: MODELS };
  }
  if (p[0] === 'apple' && p[1] === 'old') {
    return {
      ask: 'Model', q: 'This iPhone can’t receive MySiren alerts', stop: true,
      sub: 'MySiren alerts need an iPhone 11 or newer, or an iPhone SE (2020) or newer, on iOS 27.2 or later. Older iPhones can’t install iOS 27.2.',
      rows: [{ id: 'restart', label: 'Start over' }],
    };
  }
  if (p[0] === 'android' && p.length === 1) {
    return { ask: 'Brand', q: 'Which brand?', rows: BRANDS.filter((b) => b.key !== 'iphone').map((b) => ({ id: b.key, label: b.label })) };
  }
  const b = brandOf(p); const os = osName(b); const min = osMin(b);
  return {
    ask: `${os} version`, q: `Do you know your ${os} version?`, sub: `MySiren alerts need ${min} or later.`,
    rows: [
      { id: 'alerts', label: `Yes, ${min} or later`, sub: 'Show me how to check alerts' },
      { id: 'update', label: `Yes, older than ${min}`, sub: 'Show me how to update' },
      { id: 'check', label: 'No, I’m not sure', sub: 'Show me how to check' },
    ],
  };
}

/** Short label of the answer at position n, for the left column. */
function answerLabel(p, n) {
  const r = screenFor(p.slice(0, n)).rows.find((x) => x.id === p[n]);
  return r ? r.label : String(p[n]);
}

/** The phone's body for the answers so far: a plain rectangle until the visitor picks a phone. */
const ANDROID_FRAMES = new Set(['samsung', 'xiaomi']);
function frameFor(path) {
  if (path[0] === 'apple') return path[1] === 'se' ? 'se' : path[1] === 'old' ? 'none' : 'iphone';
  if (path[0] === 'android') return ANDROID_FRAMES.has(path[1]) ? path[1] : 'android';
  return 'none';
}

/* ------------------------------------------------------------------ page */

export function render(root, ctx, params) { // eslint-disable-line no-unused-vars
  ensureCss();
  setTitle('Guide');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = h('div', { class: 'g-body' });
  const page = h('div', { class: 'g-page' },
    pageHead('Set up emergency alerts', 'Answer two or three questions on the phone, then follow the demo.'),
    body);
  root.replaceChildren(h('div', { class: 'wrap' }, page));

  let alive = true;
  let path = [];
  let guessed = 0; // how many answers came from detection
  let chapter = 'alerts';
  let startAt = 0;
  let scale = 1;
  let askUI = null; // { stage, left } while the questions are showing
  let stopView = () => {};

  /** Phone drawn at 300×640, scaled so it and its buttons fit the screen. */
  function fit() {
    const mobile = innerWidth < 768;
    scale = mobile
      ? Math.min(.82, (innerWidth * .7) / 300, (innerHeight - 190) / 640)
      : Math.min(1, (innerHeight - 260) / 640);
    scale = Math.max(.5, scale);
    page.style.setProperty('--s', scale.toFixed(3));
  }
  addEventListener('resize', fit);
  fit();

  // A shared link (#/guide?brand=<key>) answers the phone questions for the visitor.
  const query = ctx?.query?.get?.('brand');
  const linked = FOLDED.has(query) ? 'other' : query;
  if (linked === 'iphone') path = ['apple'];
  else if (LABEL[linked]) path = ['android', linked];
  if (path.length === 2 && !CHAPTERS[linked]) staticGuide(); else ask();

  if (!linked) {
    detectBrand().then((d) => {
      if (!alive || path.length || !askUI) return; // the visitor already answered
      if (d.brand === 'iphone') { path = ['apple']; guessed = 1; } else if (d.brand) { path = ['android', d.brand]; guessed = 2; } else if (d.platform === 'android') { path = ['android']; guessed = 1; }
      if (!path.length) return;
      if (path.length === 2 && !CHAPTERS[d.brand]) staticGuide(); else ask();
    }).catch(() => { /* no guess: the visitor answers */ });
  }

  function phoneBox(inner) {
    return h('div', { class: 'g-phonebox' }, h('div', { class: 'g-phonescale' }, inner));
  }

  /** Remember the brand in the URL, so the page can be shared. replaceState does not re-render. */
  function setUrl(brand) {
    try { history.replaceState(null, '', brand ? '#/guide?brand=' + encodeURIComponent(brand) : '#/guide'); } catch { /* ignore */ }
  }

  /* ---------------------------------------------------------------- asking on the phone */

  /** The answers so far as a step list. A done row goes back to that question. */
  function answersList(withCurrent) {
    const n = withCurrent ? path.length + 1 : path.length;
    return h('ol', { class: 'g-steps g-answers' }, Array.from({ length: n }, (_, k) => {
      const done = k < path.length;
      return h('li', { class: 'g-step ' + (done ? 'done' : 'cur') }, h('button', {
        type: 'button', disabled: !done, on: { click: () => back(k) },
      }, h('span', { class: 'g-n', text: String(k + 1) }), h('span', { class: 'g-qa' },
        h('span', { text: screenFor(path.slice(0, k)).ask }),
        h('span', { class: 'g-a', text: done ? answerLabel(path, k) + (k < guessed ? ' (guessed)' : '') : 'Answer on the phone' }))));
    }));
  }

  function back(k) {
    path = path.slice(0, k);
    guessed = Math.min(guessed, k);
    ask('back');
  }

  function ask(dir) {
    if (!askUI) {
      stopView();
      let stopClock = () => {};
      stopView = () => { askUI = null; stopClock(); };
      if (!path.length) setUrl(null);
      const stage = h('div', { class: 'g-pick-stage' });
      const phone = h('div', { class: 'gm-phone gm--ios', dataset: { frame: frameFor(path) } }, h('div', { class: 'gm-screen g-pick' },
        h('div', { class: 'gm-island' }), h('div', { class: 'g-pick-time', 'aria-hidden': 'true', dataset: { live: 'time' } }), stage, h('div', { class: 'gm-homebar' })));
      const left = h('div', { class: 'g-left' });
      body.replaceChildren(h('div', { class: 'g-main' }, left,
        h('div', { class: 'g-right' }, phoneBox(phone), h('p', { class: 'g-cap', text: 'Tap your answer on the phone screen.' }))));
      askUI = { stage, left, phone };
      stopClock = startLive(phone); // the clock shows the visitor's own time
      dir = null;
    }
    const s = screenFor(path);
    askUI.phone.dataset.frame = frameFor(path); // morphs to the phone picked so far
    askUI.left.replaceChildren(
      h('p', { class: 'g-summary' }, h('span', { class: 'g-summary-phone', text: 'Select your device information' })),
      h('h3', { class: 'g-steps-h', text: 'Your phone' }),
      answersList(!s.stop));
    showScreen(s, dir);
  }

  function showScreen(s, dir) {
    const { stage } = askUI;
    const rows = s.rows.map((r, n) => h('div', {
      class: 'gm-row gm-row--plain g-pick-row', style: dir ? null : `animation-delay:${n * 40}ms`, role: 'button', tabindex: '0',
      on: { click: () => answer(r.id), keydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); answer(r.id); } } },
    }, h('div', { class: 'gm-row-main' },
      h('span', { class: 'gm-row-text' }, h('span', { class: 'gm-row-label', text: r.label }), r.sub ? h('span', { class: 'gm-row-sub', text: r.sub }) : null))));
    const pg = h('div', { class: 'g-pp' + (s.stop ? ' g-pp--stop' : '') },
      path.length ? h('button', { type: 'button', class: 'g-pp-back', on: { click: () => back(path.length - 1) } }, '‹ Back') : null,
      h('div', { class: 'g-pp-body' },
        s.stop ? h('div', { class: 'g-pp-icon', 'aria-hidden': 'true', text: '!' }) : null,
        h('p', { class: 'g-pick-title', text: s.q }),
        s.sub ? h('p', { class: 'g-pick-sub', text: s.sub }) : null,
        h('div', { class: 'gm-group', role: 'group', 'aria-label': s.q }, rows)));
    const old = stage.lastElementChild;
    if (old && dir && !reduced) {
      pg.classList.add(dir === 'back' ? 'g-pop-in' : 'gm-push-in');
      old.classList.add(dir === 'back' ? 'g-pop-out' : 'gm-push-out');
      old.inert = true;
      setTimeout(() => old.remove(), 450);
      stage.append(pg);
    } else stage.replaceChildren(pg);
    if (dir) pg.querySelector('.g-pick-row')?.focus({ preventScroll: true });
  }

  function answer(id) {
    if (id === 'restart') { back(0); return; }
    if (atOsQuestion(path)) { chapter = id; startAt = 0; demo(); return; }
    const next = [...path, id];
    path = next;
    const b = brandOf(next);
    if (next[0] === 'android' && b && !CHAPTERS[b]) { staticGuide(); return; }
    ask('fwd');
  }

  /** One line above the guide: the phone picked, and a way back to the questions. */
  function summary() {
    return h('p', { class: 'g-summary' },
      h('span', { class: 'g-summary-phone', text: path[0] === 'apple' ? answerLabel(path, 1) : LABEL[brandOf(path)] }),
      h('button', { type: 'button', class: 'g-link', on: { click: () => { path = []; guessed = 0; ask(); } } }, 'Change phone'));
  }

  function tabs(brand) {
    return h('div', { class: 'tabs g-tabs', role: 'tablist' }, CHAPTERS[brand].map(([k, label]) => h('button', {
      role: 'tab', type: 'button', 'aria-selected': String(k === chapter), text: label,
      on: { click: () => { chapter = k; startAt = 0; demo(); } },
    })));
  }

  /* ---------------------------------------------------------------- the demo */

  function demo() {
    stopView();
    const brand = brandOf(path);
    setUrl(brand);
    const P = createPhone(brand, chapter, { frame: frameFor(path) });
    if (startAt) { P.go(startAt, false); startAt = 0; }
    const steps = P.demo.steps;
    let playing = !reduced;
    let timer = 0;
    let endTimer = 0;
    let shown = -1;
    let flipped = 0;

    const items = steps.map((st, n) => h('li', { class: 'g-step' }, h('button', {
      type: 'button', on: { click: () => { pause(); P.go(n, false); } },
    }, h('span', { class: 'g-n', text: String(n + 1) }), h('span', { text: st.say }))));
    const end = endBlock(P.demo.end);

    const prog = h('div', { class: 'g-prog', 'aria-hidden': 'true' }, steps.map(() => h('i', null, h('b'))));
    // The step text is in the step list, so the caption is for screen readers only: it announces each step.
    const cap = h('p', { class: 'sr-only', 'aria-live': 'polite' });
    const backBtn = h('button', { type: 'button', class: 'btn', on: { click: () => { pause(); if (P.i > 0) P.go(P.i - 1, false); } } }, '‹ Back');
    const playBtn = h('button', { type: 'button', class: 'btn g-play', on: { click: togglePlay } });
    const nextBtn = h('button', { type: 'button', class: 'btn', on: { click: () => { pause(); stepForward(); } } }, 'Next ›');
    const count = h('span', { class: 'g-count muted' });

    // Drawn over the screen: the red box, the "Optional" tag and the finger dot.
    const box = h('div', { class: 'g-box' });
    const opt = h('div', { class: 'g-opt' }, h('span', { text: 'Optional' }));
    const tap = h('div', { class: 'g-tap' });
    P.screen.append(box, opt, tap);

    body.replaceChildren(h('div', { class: 'g-main' },
      h('div', { class: 'g-left' },
        summary(),
        DEMO_NOTE[brand] ? h('p', { class: 'unverified', text: DEMO_NOTE[brand] }) : null,
        tabs(brand),
        h('h3', { class: 'g-steps-h', text: 'All steps' }),
        h('ol', { class: 'g-steps', 'aria-label': 'Steps' }, items),
        end),
      h('div', { class: 'g-right g-enter' },
        phoneBox(P.el), prog, cap,
        h('div', { class: 'g-ctrl' }, backBtn, playBtn, nextBtn),
        count)));

    /** How long a step takes to play out (page change, scroll, switches), plus reading time. */
    function dwell(n) {
      const st = steps[n];
      const moveIn = n === 0 || steps[n - 1].page !== st.page ? 480 : 150;
      const keys = st.flip || st.check;
      const flips = keys ? 700 + keys.length * 900 : 0;
      // st.ms: how long the step's own animation runs (the update download and restart).
      return moveIn + (st.scroll ? 1100 : 0) + flips + (st.ms || 0) + Math.min(4200, Math.max(1800, st.say.length * 32));
    }

    function stepForward() {
      if (P.i >= steps.length - 1) return;
      if (steps[P.i].tap && tap.classList.contains('on')) {
        press();
        timer = setTimeout(() => P.advance(), 260);
      } else P.go(P.i + 1, true);
    }
    function press() { tap.classList.remove('press'); void tap.offsetWidth; tap.classList.add('press'); }

    function schedule() {
      clearTimeout(timer);
      if (!playing || P.i === steps.length - 1) return;
      timer = setTimeout(() => { if (playing) stepForward(); }, dwell(P.i));
    }

    function sync() {
      const n = P.i;
      if (n !== shown) {
        shown = n;
        flipped = 0;
        const last = n === steps.length - 1;
        items.forEach((li, k) => { li.classList.toggle('cur', k === n); li.classList.toggle('done', k < n); });
        [...prog.children].forEach((seg, k) => {
          const bar = seg.firstChild;
          bar.style.transition = 'none';
          bar.style.width = k < n ? '100%' : '0%';
          if (k === n) {
            void bar.offsetWidth;
            if (playing) bar.style.transition = `width ${dwell(n)}ms linear`;
            bar.style.width = '100%';
          }
        });
        cap.textContent = steps[n].say;
        count.textContent = `Step ${n + 1} of ${steps.length}`;
        backBtn.disabled = n === 0;
        nextBtn.disabled = last;
        // The end block appears once the last step has finished playing. The demo then stops.
        clearTimeout(endTimer);
        end.classList.remove('on');
        if (last) {
          endTimer = setTimeout(() => {
            end.classList.add('on');
            items[n].classList.replace('cur', 'done');
            playing = false;
            setPlayLabel();
          }, reduced ? 0 : dwell(n));
        }
        setPlayLabel();
        schedule();
      }
      overlays();
    }

    /** Newest page on the screen, skipping one that is sliding out. */
    function livePage() {
      const pages = [...P.screen.querySelectorAll('.gm-page')].filter((p) => !/gm-(push|zoom|fade)-out/.test(p.className));
      return pages[pages.length - 1];
    }

    /** Rect of an element in the phone's own (unscaled) pixels, or null when it is off screen. */
    function rectOf(el) {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const sr = P.screen.getBoundingClientRect();
      const x = (r.left - sr.left) / scale; const y = (r.top - sr.top) / scale;
      const w = r.width / scale; const ht = r.height / scale;
      const cx = x + w / 2; const cy = y + ht / 2;
      if (cx < 8 || cx > sr.width / scale - 8 || cy < 34 || cy > sr.height / scale - 20) return null;
      return { x, y, w, h: ht };
    }

    function place(el, r, pad) {
      el.style.left = `${r.x - pad}px`; el.style.top = `${r.y - pad}px`;
      el.style.width = `${r.w + pad * 2}px`; el.style.height = `${r.h + pad * 2}px`;
    }

    /** Red box on what to look at, finger dot on what to tap. Switch steps go one switch at a time. */
    function overlays() {
      const st = steps[P.i];
      const pg = livePage();
      // Wait for a page to finish sliding or zooming in before framing anything on it.
      if (pg && pg.getAnimations && pg.getAnimations().some((a) => a.playState === 'running')) {
        box.classList.remove('on'); tap.classList.remove('on'); return;
      }
      let target = null;
      let tapAt = null;
      let rows = null;
      if (pg && st.action === 'switches') {
        // flip: switches that start off; the finger turns each on. check: switches already on; the box walks down them.
        const sws = (st.flip || st.check || []).map((k) => pg.querySelector(`.gm-sw[data-k="${k}"], .gm-msw[data-k="${k}"]`)).filter(Boolean);
        const doneCls = st.flip ? 'gm-on' : 'gm-seen';
        const done = sws.filter((e) => e.classList.contains(doneCls)).length;
        if (st.flip && done > flipped) { flipped = done; press(); }
        const nextSw = sws.find((e) => !e.classList.contains(doneCls));
        tapAt = st.flip ? nextSw || null : null;
        const cur = nextSw || sws[sws.length - 1];
        target = cur && cur.closest('.gm-row, .gm-mrow');
        // Once every switch is checked, one box frames them all.
        if (st.check && !nextSw && sws.length) rows = [sws[0], sws[sws.length - 1]].map((e) => rectOf(e.closest('.gm-row, .gm-mrow')));
        const o = st.optional && pg.querySelector(`.gm-sw[data-k="${st.optional}"], .gm-msw[data-k="${st.optional}"]`);
        const orow = o && o.closest('.gm-row, .gm-mrow');
        const or = rectOf(orow);
        if (or) {
          place(opt, or, 2);
          // The tag sits right after the label's text, clear of the red box above and below.
          const label = orow.querySelector('.gm-row-label, .gm-mrow-label');
          if (label) {
            const range = document.createRange();
            range.selectNodeContents(label);
            const lr = range.getBoundingClientRect();
            const sr = P.screen.getBoundingClientRect();
            opt.firstChild.style.left = `${(lr.right - sr.left) / scale - (or.x - 2) + 6}px`;
            opt.firstChild.style.top = `${(lr.top + lr.height / 2 - sr.top) / scale - (or.y - 2)}px`;
          }
          opt.classList.add('on');
        } else opt.classList.remove('on');
      } else {
        opt.classList.remove('on');
        if (pg) {
          const t = pg.querySelector('.gm-target');
          target = t ? (t.querySelector('.gm-app') || t) : pg.querySelector('.gm-mark');
          tapAt = t || null;
        }
      }
      const br = rows && rows[0] && rows[1]
        ? { x: Math.min(rows[0].x, rows[1].x), y: rows[0].y, w: Math.max(rows[0].w, rows[1].w), h: rows[1].y + rows[1].h - rows[0].y }
        : rectOf(target);
      if (br) { place(box, br, 3); box.classList.add('on'); } else box.classList.remove('on');
      const tr = reduced ? null : rectOf(tapAt);
      if (!tr) { tap.classList.remove('on'); return; }
      tap.style.left = `${tr.w > 160 ? tr.x + 48 : tr.x + tr.w / 2}px`;
      tap.style.top = `${tr.y + tr.h / 2}px`;
      tap.classList.add('on');
    }

    function setPlayLabel() {
      const atEnd = !playing && end.classList.contains('on');
      playBtn.textContent = playing ? '❚❚ Pause' : atEnd ? '↺ Replay' : '▶ Play';
      playBtn.setAttribute('aria-pressed', String(playing));
    }
    function pause() { playing = false; clearTimeout(timer); setPlayLabel(); freezeBar(); }
    function freezeBar() { const seg = prog.children[P.i]?.firstChild; if (seg) { seg.style.transition = 'none'; seg.style.width = '100%'; } }
    function togglePlay() {
      if (playing) { pause(); return; }
      playing = true;
      if (P.i === steps.length - 1) P.start(chapter, 0);
      shown = -1; // restart this step's progress bar and timer
      setPlayLabel();
    }

    // A timer, not requestAnimationFrame: it keeps the overlays in step even in a background tab.
    const loop = setInterval(sync, 60);
    sync();
    stopView = () => { clearTimeout(timer); clearTimeout(endTimer); clearInterval(loop); P.destroy(); };

    function endBlock(e) {
      const el = h('div', { class: 'g-end', 'aria-live': 'polite' });
      if (!e) return el;
      const done = !e.options || !e.options.length;
      el.append(...[
        h('p', { class: 'g-end-q' }, done ? h('span', { class: 'dot-ok' }) : null, h('strong', { text: e.q })),
        e.note ? h('p', { class: 'muted', text: e.note }) : null,
        e.link ? h('p', null, h('a', { href: e.link.href, text: e.link.text + ' ›' })) : null,
        done ? null : h('div', { class: 'g-end-opts' }, e.options.map((o) => h('button', {
          type: 'button', class: 'btn', text: o.label,
          on: { click: () => { startAt = o.at || 0; chapter = o.go; demo(); } },
        }))),
        e.help ? h('div', { class: 'g-end-help' },
          h('p', { class: 'g-end-q' }, h('span', { class: 'dot-help', 'aria-hidden': 'true', text: '?' }), h('strong', { text: e.help.q })),
          h('ul', { class: 'muted' }, e.help.items.map((it) => {
            const [text, go] = [].concat(it);
            return h('li', null, text, go ? ' ' : null, go ? h('button', {
              type: 'button', class: 'g-link', text: go.label + ' ›',
              on: { click: () => { startAt = 0; chapter = go.go; demo(); } },
            }) : null);
          }))) : null,
      ].filter(Boolean));
      return el;
    }
  }

  /** Brands without a drawn demo yet: text steps, and a phone showing the menu path. */
  function staticGuide() {
    stopView();
    stopView = () => {};
    const brand = brandOf(path);
    setUrl(brand);
    const menu = PATHS[brand];
    const steps = [
      `Update your phone to the latest software, then restart it. MySiren alerts need ${osMin(brand)} or later.`,
      menu ? `Open ${menu.join(' → ')}.` : 'Open Settings and search for “emergency alerts”. The menu differs by model and OS version.',
      'Check that every alert type is on, and turn on any that is off. Test Alert is optional.',
    ];
    const rows = (menu || ['Settings', 'Search “emergency alerts”']).map((t, n) => h('div', { class: 'gm-row gm-row--plain', style: `animation-delay:${n * 0.9 + 0.4}s` },
      h('div', { class: 'gm-row-main' }, h('span', { class: 'gm-row-text' }, h('span', { class: 'gm-row-label', text: t })))));
    // Starts as a generic Android, then morphs into the brand's phone.
    const phone = h('div', { class: 'gm-phone g-schem', 'aria-hidden': 'true', dataset: { frame: 'android' } }, h('div', { class: 'gm-screen' },
      h('div', { class: 'gm-island' }),
      h('div', { class: 'g-schem-body' },
        h('p', { class: 'g-schem-title', text: 'Menu path' }),
        h('div', { class: 'gm-group g-schem-rows' }, rows),
        h('p', { class: 'g-schem-soon', text: `Animated demo for ${LABEL[brand]} coming soon` })),
      h('div', { class: 'gm-homebar' })));

    body.replaceChildren(h('div', { class: 'g-main' },
      h('div', { class: 'g-left' },
        summary(),
        h('p', { class: 'unverified', text: 'Not yet checked on a device' }),
        h('h3', { class: 'g-steps-h', text: 'All steps' }),
        h('ol', { class: 'g-steps', 'aria-label': 'Steps' }, steps.map((s, n) => h('li', { class: 'g-step' },
          h('div', { class: 'g-row' }, h('span', { class: 'g-n', text: String(n + 1) }), h('span', { text: s }))))),
        h('div', { class: 'g-end on' },
          h('p', { class: 'g-end-q' }, h('strong', { text: 'Then confirm it worked.' })),
          h('p', { class: 'muted' }, 'After the next alert, check ', h('a', { href: '#/history', text: 'History' }),
            '. Many Android phones also list received alerts at the bottom of the same settings page.'))),
      h('div', { class: 'g-right g-enter' }, phoneBox(phone))));
    setTimeout(() => { phone.dataset.frame = frameFor(path); }, 80);
  }

  return () => {
    alive = false;
    stopView();
    removeEventListener('resize', fit);
  };
}

/** Adds the page stylesheets once, relative to this module, so index.html needs no change. */
function ensureCss() {
  if (!document.querySelector('link[data-guide-css]')) {
    document.head.append(h('link', { rel: 'stylesheet', href: new URL('../../css/guide.css', import.meta.url).href, 'data-guide-css': true }));
  }
  // The phone's own styles. js/guide-mockup.js checks the same attribute.
  if (!document.querySelector('link[data-gm-css]')) {
    document.head.append(h('link', { rel: 'stylesheet', href: new URL('../../css/guide-mockup.css', import.meta.url).href, 'data-gm-css': true }));
  }
}
