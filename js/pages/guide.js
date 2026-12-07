// Guide page (#/guide, old #/help redirects here). A drawn phone first asks which phone and OS
// version the visitor has (a small menu on its screen), then plays the matching demo
// (js/guide-mockup.js). Left column: the answers so far, then the demo's steps. Stacked on mobile.
// No innerHTML, no storage, no external hosts. Detection runs in the browser only.
import { h, setTitle, pageHead } from '../util.js';
import { t, locale, phoneLocale, localized } from '../i18n.js';
import { createPhone, startLive } from '../guide-mockup.js';

// Brands, in the order the phone lists them. Their names are translated (guide.brand.<key>), e.g. 三星 for Samsung.
export const BRANDS = ['iphone', 'samsung', 'xiaomi', 'redmagic', 'other'];
// Brands that had their own entry before: their phones and old links now get Other Android (stock Android).
const FOLDED = new Set(['pixel', 'oppo', 'realme', 'vivo', 'honor', 'huawei']);

const isBrand = (key) => BRANDS.includes(key);
const brandLabel = (key) => (isBrand(key) ? t('guide.brand.' + key) : '');

// Model prefix table, checked in order. Model strings come from
// navigator.userAgentData.getHighEntropyValues(['model']) or the old UA string.
const MODEL_RULES = [
  [/^(SM-|Samsung)/i, 'samsung'],
  [/^(Redmi|POCO|Xiaomi|Mi\s)/i, 'xiaomi'],
  [/^2[2-5]\d{2}[A-Z0-9]+$/i, 'xiaomi'],
  // REDMAGIC model codes seen so far end in 9J (NX809J is the 11 Pro, from the supplied screenshots). Only a guess.
  [/^(REDMAGIC|NX\d{2}9J$)/i, 'redmagic'],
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

    // A real model that is none of the brands above: stock Android is the closest demo. Chrome's reduced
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
  // Tab labels: guide.tab.<chapter>, with {os} the OS name.
  iphone: ['check', 'update', 'alerts'],
  samsung: ['check', 'update', 'alerts'],
  xiaomi: ['check', 'update', 'alerts'],
  redmagic: ['check', 'update', 'alerts'],
  other: ['check', 'update', 'alerts'],
};
// Shown under the phone's name for demos drawn from a generic OS rather than the visitor's own make (guide.note.<brand>).
const DEMO_NOTE = new Set(['other']);
// The drawn phone each brand's demo uses (js/guide-mockup.js skins). A phone not yet translated into the site's
// language shows in English, with guide.note.english_phone under its name.
const SKIN = { iphone: 'ios', samsung: 'samsung', xiaomi: 'xiaomi', redmagic: 'redmagic', other: 'aosp' };
const MODELS = ['m11', 'se', 'old']; // labels: guide.model.<id>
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
      ask: t('guide.ask.phone'), q: t('guide.q.phone'), sub: t('guide.q.phone.sub'),
      rows: [{ id: 'apple', label: t('guide.brand.apple'), sub: t('guide.brand.iphone') }, { id: 'android', label: t('guide.brand.android'), sub: t('guide.q.phone.android_sub') }],
    };
  }
  if (p[0] === 'apple' && p.length === 1) {
    return { ask: t('guide.ask.model'), q: t('guide.q.model'), sub: t('guide.q.model.sub'), rows: MODELS.map((id) => ({ id, label: t('guide.model.' + id) })) };
  }
  if (p[0] === 'apple' && p[1] === 'old') {
    return {
      ask: t('guide.ask.model'), q: t('guide.q.old'), stop: true,
      sub: t('guide.q.old.sub'),
      rows: [{ id: 'restart', label: t('guide.start_over') }],
    };
  }
  if (p[0] === 'android' && p.length === 1) {
    return { ask: t('guide.ask.brand'), q: t('guide.q.brand'), missing: true, rows: BRANDS.filter((b) => b !== 'iphone').map((b) => ({ id: b, label: brandLabel(b) })) };
  }
  const b = brandOf(p); const os = osName(b); const min = osMin(b);
  return {
    ask: t('guide.ask.os', { os }), q: t('guide.q.os', { os }), sub: t('guide.q.os.sub', { min }),
    rows: [
      { id: 'alerts', label: t('guide.os.alerts', { min }), sub: t('guide.os.alerts.sub') },
      { id: 'update', label: t('guide.os.update', { min }), sub: t('guide.os.update.sub') },
      { id: 'check', label: t('guide.os.check'), sub: t('guide.os.check.sub') },
    ],
  };
}

/** Short label of the answer at position n, for the left column. */
function answerLabel(p, n) {
  const r = screenFor(p.slice(0, n)).rows.find((x) => x.id === p[n]);
  return r ? r.label : String(p[n]);
}

/** The phone's body for the answers so far: a plain rectangle until the visitor picks a phone. */
const ANDROID_FRAMES = new Set(['samsung', 'xiaomi', 'redmagic']);
function frameFor(path) {
  if (path[0] === 'apple') return path[1] === 'se' ? 'se' : path[1] === 'old' ? 'none' : 'iphone';
  if (path[0] === 'android') return ANDROID_FRAMES.has(path[1]) ? path[1] : 'android';
  return 'none';
}

/* ------------------------------------------------------------------ page */

// Where the visitor was when the language changed: the page re-renders, then picks up here.
let resume = null;

export function render(root, ctx, params) { // eslint-disable-line no-unused-vars
  ensureCss();
  setTitle(t('guide.tab'));

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = h('div', { class: 'g-body' });
  const page = h('div', { class: 'g-page' },
    pageHead(t('guide.title'), t('guide.sub')),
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
  let shownPhone = null; // the demo's phone while one is showing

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
  else if (isBrand(linked)) path = ['android', linked];
  const resumed = resume;
  resume = null;
  if (resumed) {
    ({ path, guessed } = resumed);
    if (resumed.chapter) { chapter = resumed.chapter; startAt = resumed.step; demo(); } else ask();
  } else ask();
  const onLocale = () => {
    resume = { path, guessed, chapter: shownPhone ? chapter : null, step: shownPhone ? shownPhone.i : 0 };
  };
  document.addEventListener('mysiren:locale', onLocale);

  if (!linked && !resumed) {
    detectBrand().then((d) => {
      if (!alive || path.length || !askUI) return; // the visitor already answered
      if (d.brand === 'iphone') { path = ['apple']; guessed = 1; } else if (d.brand) { path = ['android', d.brand]; guessed = 2; } else if (d.platform === 'android') { path = ['android']; guessed = 1; }
      if (!path.length) return;
      ask();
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
        h('span', { class: 'g-a', text: done ? (k < guessed ? t('guide.guessed', { answer: answerLabel(path, k) }) : answerLabel(path, k)) : t('guide.answer_on_phone') }))));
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
      shownPhone = null;
      let stopClock = () => {};
      stopView = () => { askUI = null; stopClock(); };
      if (!path.length) setUrl(null);
      const stage = h('div', { class: 'g-pick-stage' });
      const phone = h('div', { class: 'gm-phone gm--ios', dataset: { frame: frameFor(path) } }, h('div', { class: 'gm-screen g-pick' },
        h('div', { class: 'gm-island' }), h('div', { class: 'g-pick-time', 'aria-hidden': 'true', dataset: { live: 'time' } }), stage, h('div', { class: 'gm-homebar' })));
      const left = h('div', { class: 'g-left' });
      body.replaceChildren(h('div', { class: 'g-main' }, left,
        h('div', { class: 'g-right' }, phoneBox(phone), h('p', { class: 'g-cap', text: t('guide.tap_answer') }))));
      askUI = { stage, left, phone };
      stopClock = startLive(phone); // the clock shows the visitor's own time
      dir = null;
    }
    const s = screenFor(path);
    askUI.phone.dataset.frame = frameFor(path); // morphs to the phone picked so far
    askUI.left.replaceChildren(
      h('p', { class: 'g-summary' }, h('span', { class: 'g-summary-phone', text: t('guide.select_device') })),
      h('h3', { class: 'g-steps-h', text: t('guide.your_phone') }),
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
      path.length ? h('button', { type: 'button', class: 'g-pp-back', on: { click: () => back(path.length - 1) } }, t('guide.back')) : null,
      h('div', { class: 'g-pp-body' },
        s.stop ? h('div', { class: 'g-pp-icon', 'aria-hidden': 'true', text: '!' }) : null,
        h('p', { class: 'g-pick-title', text: s.q }),
        s.sub ? h('p', { class: 'g-pick-sub', text: s.sub }) : null,
        h('div', { class: 'gm-group', role: 'group', 'aria-label': s.q }, rows),
        s.missing ? missingBrand() : null));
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

  /** Under the brand list: a way to send in a phone the Guide doesn't draw yet (Tally, opens in a new tab). */
  function missingBrand() {
    const id = localized(ctx?.config?.tally?.phone_form_id);
    if (!id) return null; // no form yet: hide the section
    return h('div', { class: 'g-missing' },
      h('p', { class: 'g-pick-title', text: t('guide.missing.title') }),
      h('p', { class: 'g-pick-sub', text: t('guide.missing.sub') }),
      h('div', { class: 'gm-group' },
        h('a', { class: 'gm-row gm-row--plain g-pick-row g-missing-row', href: `https://tally.so/r/${encodeURIComponent(id)}`, target: '_blank', rel: 'noopener',
          'aria-label': `${t('guide.missing.button')} (${t('guide.missing.new_tab')})` },
          h('div', { class: 'gm-row-main' },
            h('span', { class: 'gm-row-text' }, h('span', { class: 'gm-row-label', text: t('guide.missing.button') })),
            h('span', { class: 'g-ext', 'aria-hidden': 'true', text: '↗' })))));
  }

  function answer(id) {
    if (id === 'restart') { back(0); return; }
    if (atOsQuestion(path)) { chapter = id; startAt = 0; demo(); return; }
    const next = [...path, id];
    path = next;
    ask('fwd');
  }

  /** One line above the guide: the phone picked, and a way back to the questions. */
  function summary() {
    return h('p', { class: 'g-summary' },
      h('span', { class: 'g-summary-phone', text: path[0] === 'apple' ? answerLabel(path, 1) : brandLabel(brandOf(path)) }),
      h('button', { type: 'button', class: 'g-link', on: { click: () => { path = []; guessed = 0; ask(); } } }, t('guide.change_phone')));
  }

  function tabs(brand) {
    return h('div', { class: 'tabs g-tabs', role: 'tablist' }, CHAPTERS[brand].map((k) => h('button', {
      role: 'tab', type: 'button', 'aria-selected': String(k === chapter), text: t('guide.tab.' + k, { os: osName(brand) }),
      on: { click: () => { chapter = k; startAt = 0; demo(); } },
    })));
  }

  /* ---------------------------------------------------------------- the demo */

  function demo() {
    stopView();
    const brand = brandOf(path);
    setUrl(brand);
    // The REDMAGIC home screen's game pauses the demo while it runs, and resumes it after its crash if it was playing.
    let resumeAfterGame = false;
    const onGame = (open) => {
      if (open) { resumeAfterGame = playing; pause(); } else if (resumeAfterGame) { resumeAfterGame = false; togglePlay(); }
    };
    const P = createPhone(brand, chapter, { frame: frameFor(path), onGame });
    shownPhone = P;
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
    const backBtn = h('button', { type: 'button', class: 'btn', on: { click: () => { pause(); if (P.i > 0) P.go(P.i - 1, false); } } }, t('guide.back'));
    const playBtn = h('button', { type: 'button', class: 'btn g-play', on: { click: togglePlay } });
    const nextBtn = h('button', { type: 'button', class: 'btn', on: { click: () => { pause(); stepForward(); } } }, t('guide.next'));
    const count = h('span', { class: 'g-count muted' });

    // Drawn over the screen: the red box, the "Optional" tag and the finger dot.
    const box = h('div', { class: 'g-box' });
    const opt = h('div', { class: 'g-opt' }, h('span', { text: t('guide.optional') }));
    const tap = h('div', { class: 'g-tap' });
    P.screen.append(box, opt, tap);

    body.replaceChildren(h('div', { class: 'g-main' },
      h('div', { class: 'g-left' },
        summary(),
        DEMO_NOTE.has(brand) ? h('p', { class: 'unverified', text: t('guide.note.' + brand) }) : null,
        phoneLocale(SKIN[brand]) !== locale() ? h('p', { class: 'unverified', text: t('guide.note.english_phone') }) : null,
        tabs(brand),
        h('h3', { class: 'g-steps-h', text: t('guide.all_steps') }),
        h('ol', { class: 'g-steps', 'aria-label': t('guide.steps') }, items),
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
        count.textContent = t('guide.step_of', { n: n + 1, total: steps.length });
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
      playBtn.textContent = t(playing ? 'guide.pause' : atEnd ? 'guide.replay' : 'guide.play');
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
        e.link ? h('p', null, h('a', { href: e.link.href, text: t('guide.more', { text: e.link.text }) })) : null,
        done ? null : h('div', { class: 'g-end-opts' }, e.options.map((o) => h('button', {
          type: 'button', class: 'btn', text: o.label,
          on: { click: () => { startAt = o.at || 0; chapter = o.go; demo(); } },
        }))),
        e.help ? h('div', { class: 'g-end-help' },
          h('p', { class: 'g-end-q' }, h('span', { class: 'dot-help', 'aria-hidden': 'true', text: '?' }), h('strong', { text: e.help.q })),
          h('ul', { class: 'muted' }, e.help.items.map((it) => {
            const [text, go] = [].concat(it);
            return h('li', null, text, go ? ' ' : null, go ? h('button', {
              type: 'button', class: 'g-link', text: t('guide.more', { text: go.label }),
              on: { click: () => { startAt = 0; chapter = go.go; demo(); } },
            }) : null);
          }))) : null,
      ].filter(Boolean));
      return el;
    }
  }

  return () => {
    alive = false;
    document.removeEventListener('mysiren:locale', onLocale);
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
