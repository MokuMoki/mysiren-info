// Preview alert: a full-screen mock phone that replays one alert (pop-up, siren,
// vibration, spoken text). Plain ES module, no framework.
// Alert text is only ever set via textContent. Nothing is stored (no localStorage).
import { h, guessBrandSync } from './util.js';

const RIBBON_TEXT = 'PREVIEW, NOT A REAL ALERT';
const NOTE_TEXT = 'Title on your phone may differ by OS version.';
const NO_VOICE_TEXT = 'No voice available in this browser';

// AOSP vibration pattern: index 0 is a delay, then on/off alternate (odd = on).
const PATTERN = [0, 2000, 500, 1000, 500, 1000, 500, 2000, 500, 1000, 500, 1000];
const SIREN_MS = PATTERN.reduce((a, b) => a + b, 0);
const TONE_HZ = [853, 960];
const TONE_GAIN = 0.25;
const RAMP_S = 0.01;

const PHONES = [
  { key: 'iphone', label: 'iPhone' },
  { key: 'android', label: 'Android (stock)' },
  { key: 'samsung', label: 'Samsung' },
  { key: 'xiaomi', label: 'Xiaomi' },
];
const BRAND_DEVICE_RE = { android: /android/i, samsung: /samsung/i, xiaomi: /xiaomi/i };
// Latin script letters, digits, punctuation (incl. en dash) and spaces only.
const LATIN_RE = /^[\p{Script=Latin}\p{N}\p{P}\p{S}\p{Zs}]+$/u;

const WARN_LEAD = 'This will sound like a real emergency alert.';
const WARN_BODY = "A loud siren plays for about 10 seconds, the phone may vibrate, and a voice reads the message aloud. People nearby may think it is a real alert. Don't play it in public, on public transport, or near anyone who could be alarmed. Lower your volume first.";
const WARN_TICK = "I'm not in a public place and I understand this is only a preview.";

let activePreview = null; // only one preview is open at a time
let cssLoaded = false;

/** Load css/preview.css next to this module (idempotent). */
function ensureCss() {
  if (cssLoaded) return;
  cssLoaded = true;
  if (document.querySelector('link[data-pv-css]')) return;
  document.head.appendChild(h('link', {
    rel: 'stylesheet',
    href: new URL('../css/preview.css', import.meta.url).href,
    'data-pv-css': '',
  }));
}

/** Android title: brand's own header if Latin script, else any Android Latin header, else the stock title. */
function androidTitle(alert, brand, tierCfg) {
  const reports = Array.isArray(alert.reports) ? alert.reports : [];
  const headers = (re) => reports
    .filter((r) => r && typeof r.device === 'string' && re.test(r.device)
      && typeof r.header_as_displayed === 'string' && r.header_as_displayed.trim() !== '')
    .map((r) => r.header_as_displayed);
  const latin = (list) => list.find((t) => LATIN_RE.test(t));
  return latin(headers(BRAND_DEVICE_RE[brand] || BRAND_DEVICE_RE.android))
    || latin(headers(BRAND_DEVICE_RE.android))
    || tierCfg.android_stock_title
    || alert.tier;
}

/**
 * Speech fallback hook. Returns null for now: eSpeak-NG WASM (en only, GPL-3.0,
 * served as a separate unmodified file) is pending owner approval.
 * When approved, return an async function (text) => Promise<void> that speaks it.
 */
function loadFallbackTTS() {
  return null;
}

/** Wait up to 1 s for voices to load (voiceschanged), then return whatever is there. */
function getVoices(synth) {
  return new Promise((resolve) => {
    const now = synth.getVoices();
    if (now.length) return resolve(now);
    let timer = null;
    const done = () => {
      clearTimeout(timer);
      synth.removeEventListener('voiceschanged', done);
      resolve(synth.getVoices());
    };
    timer = setTimeout(done, 1000);
    synth.addEventListener('voiceschanged', done);
  });
}

function readingMs(text) {
  const words = String(text).split(/\s+/).filter(Boolean).length;
  return Math.min(15000, Math.max(3000, words * 400));
}

/**
 * Open the preview overlay for one alert.
 * @param {object} alert  an entry from data/alerts.json
 * @param {{config: object}} ctx  config = site.config.json contents
 */
export function openPreview(alert, ctx = {}) {
  if (activePreview) activePreview.close();
  ensureCss();

  const config = ctx.config || {};
  const tierCfg = (config.tiers || {})[alert.tier] || {};
  const verbatim = alert.message && typeof alert.message.verbatim === 'string' ? alert.message.verbatim : '';
  const guessed = guessBrandSync();

  const state = {
    phone: PHONES.some((p) => p.key === guessed) ? guessed : 'android',
    siren: true,
    voice: true,
  };
  state.voice = state.phone !== 'iphone';

  let run = null;       // current playback record, or null when idle
  let closed = false;
  let popEl = null;     // pop-up element of the current mock phone
  let phoneEl = null;   // phone frame element (gets the shake class on iPhone)
  const previouslyFocused = document.activeElement;
  const prevOverflow = document.body.style.overflow;

  // ---- Controls -----------------------------------------------------------
  const phoneChips = PHONES.map((p) => h('button', {
    type: 'button', class: 'pv-chip', 'aria-pressed': 'false', text: p.label,
    on: { click: () => setPhone(p.key) },
  }));
  const sirenChip = h('button', {
    type: 'button', class: 'pv-chip', 'aria-pressed': 'true', text: 'Siren: on',
    on: { click: () => { state.siren = !state.siren; refreshChips(); } },
  });
  const voiceChip = h('button', {
    type: 'button', class: 'pv-chip', 'aria-pressed': 'false', text: 'Voice: off',
    on: { click: () => { state.voice = !state.voice; refreshChips(); } },
  });
  const playBtn = h('button', { type: 'button', class: 'pv-btn pv-btn-primary', text: 'Play', on: { click: openWarn } });
  const silentBtn = h('button', { type: 'button', class: 'pv-btn', text: 'Silent preview', on: { click: () => start(false) } });
  const closeBtn = h('button', { type: 'button', class: 'pv-close', 'aria-label': 'Close preview', text: '×', on: { click: () => close() } });

  // ---- Stage --------------------------------------------------------------
  const stopBtn = h('button', {
    type: 'button', class: 'pv-stop', text: 'Stop', hidden: true,
    on: { click: () => halt('Stopped.') },
  });
  const phoneBox = h('div', { class: 'pv-phone-box' }, stopBtn);
  const capStatus = h('p', { class: 'pv-cap-status' });
  const capText = h('pre', { class: 'pv-cap-text' });
  const caption = h('div', { class: 'pv-caption', role: 'status', 'aria-live': 'polite' }, capStatus, capText);
  const note = h('p', { class: 'pv-note', text: NOTE_TEXT });
  const stage = h('div', { class: 'pv-stage' }, phoneBox, note, caption);

  // ---- Warning dialog ------------------------------------------------------
  const tickInput = h('input', { type: 'checkbox', class: 'pv-tick-input' });
  const cancelBtn = h('button', { type: 'button', class: 'pv-btn', text: 'Cancel', on: { click: closeWarn } });
  const confirmBtn = h('button', {
    type: 'button', class: 'pv-btn pv-btn-danger', text: 'Play preview', disabled: true,
    on: { click: () => { if (!tickInput.checked) return; closeWarn(); start(true); } },
  });
  tickInput.addEventListener('change', () => { confirmBtn.disabled = !tickInput.checked; });
  const warnWrap = h('div', { class: 'pv-warn-wrap', hidden: true },
    h('div', {
      class: 'pv-warn', role: 'alertdialog', 'aria-modal': 'true',
      'aria-labelledby': 'pv-warn-lead', 'aria-describedby': 'pv-warn-body',
    },
    h('p', { id: 'pv-warn-lead' }, h('strong', { text: WARN_LEAD })),
    h('p', { id: 'pv-warn-body', text: WARN_BODY }),
    h('label', { class: 'pv-tick' }, tickInput, h('span', { text: WARN_TICK })),
    h('div', { class: 'pv-warn-actions' }, cancelBtn, confirmBtn)));

  const overlay = h('div', {
    class: 'pv-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pv-title', tabindex: '-1',
  },
  h('div', { class: 'pv-inner' },
    h('div', { class: 'pv-head' },
      h('div', null,
        h('h2', { id: 'pv-title', class: 'pv-title', text: 'Preview alert' }),
        h('p', { class: 'pv-sub', text: alert.tier || '' })),
      closeBtn),
    h('div', { class: 'pv-controls' },
      h('div', { class: 'pv-chips', role: 'group', 'aria-label': 'Phone' }, phoneChips),
      h('div', { class: 'pv-chips', role: 'group', 'aria-label': 'Sound options' }, sirenChip, voiceChip)),
    h('div', { class: 'pv-actions' }, playBtn, silentBtn),
    stage),
  warnWrap);

  // ---- Mock phone -----------------------------------------------------------
  const ribbon = () => h('div', { class: 'pv-ribbon', 'aria-hidden': 'true', text: RIBBON_TEXT });

  function buildPhone() {
    let phone;
    let pop;
    if (state.phone === 'iphone') {
      pop = h('div', { class: 'pv-pop pv-banner' }, ribbon(),
        h('div', { class: 'pv-banner-head' },
          h('span', { class: 'pv-warn-icon', 'aria-hidden': 'true', text: '⚠' }),
          h('strong', { class: 'pv-banner-title', text: tierCfg.ios_title || alert.tier || '' })),
        h('div', { class: 'pv-body', text: verbatim }));
      phone = h('div', { class: 'pv-phone pv-phone-iphone' },
        h('div', { class: 'pv-screen pv-screen-iphone' }, pop));
    } else {
      pop = h('div', { class: 'pv-pop pv-dialog' }, ribbon(),
        h('div', { class: 'pv-dialog-title', text: androidTitle(alert, state.phone, tierCfg) }),
        h('div', { class: 'pv-body', text: verbatim }),
        h('div', { class: 'pv-dialog-actions' }, h('span', { class: 'pv-ok', 'aria-hidden': 'true', text: 'OK' })));
      phone = h('div', { class: 'pv-phone pv-phone-android' },
        h('div', { class: 'pv-screen pv-screen-android' }, pop));
    }
    phone.classList.add('pv-phone--' + state.phone);
    popEl = pop;
    phoneEl = phone;
    phoneBox.replaceChildren(phone, stopBtn);
  }

  function setPressed(el, on) {
    el.setAttribute('aria-pressed', String(on));
    el.classList.toggle('is-on', on);
  }

  function refreshChips() {
    phoneChips.forEach((el, i) => setPressed(el, PHONES[i].key === state.phone));
    setPressed(sirenChip, state.siren);
    sirenChip.textContent = 'Siren: ' + (state.siren ? 'on' : 'off');
    setPressed(voiceChip, state.voice);
    voiceChip.textContent = 'Voice: ' + (state.voice ? 'on' : 'off');
  }

  function setPhone(key) {
    if (run) return;
    state.phone = key;
    state.voice = key !== 'iphone';
    buildPhone();
    refreshChips();
  }

  function setPlaying(on) {
    playBtn.disabled = on;
    silentBtn.disabled = on;
    phoneChips.forEach((el) => { el.disabled = on; });
    sirenChip.disabled = on;
    voiceChip.disabled = on;
    stopBtn.hidden = !on;
    stage.classList.toggle('is-playing', on);
  }

  function setCaption(status, text = '') {
    capStatus.textContent = status;
    capText.textContent = text;
  }

  // ---- Warning -----------------------------------------------------------
  function openWarn() {
    tickInput.checked = false;       // never remembered
    confirmBtn.disabled = true;
    warnWrap.hidden = false;
    cancelBtn.focus();
  }

  function closeWarn() {
    warnWrap.hidden = true;
    playBtn.focus();
  }

  // ---- Playback ------------------------------------------------------------
  function later(r, ms, fn) {
    r.timers.push(setTimeout(() => { if (run === r) fn(); }, ms));
  }

  function playTone(r) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    let ctx;
    try { ctx = new Ctx(); } catch { return; }
    r.ctx = ctx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    const t0 = ctx.currentTime + 0.05;
    let t = t0;
    for (let i = 0; i < PATTERN.length; i++) {
      const d = PATTERN[i] / 1000;
      if (i % 2 === 1) { // odd steps are "on"
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(TONE_GAIN, t + RAMP_S);
        gain.gain.setValueAtTime(TONE_GAIN, t + d - RAMP_S);
        gain.gain.linearRampToValueAtTime(0, t + d);
      }
      t += d;
    }
    for (const f of TONE_HZ) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      osc.connect(gain);
      osc.start(t0);
      osc.stop(t0 + SIREN_MS / 1000 + 0.1);
      r.oscs.push(osc);
    }
  }

  /** Resolves true when the browser voice ends (or errors), false if no English voice exists. */
  function speakBrowser(r, text) {
    return new Promise((resolve) => {
      const synth = window.speechSynthesis;
      if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') return resolve(false);
      getVoices(synth).then((voices) => {
        if (run !== r) return resolve(true);
        const en = voices.filter((v) => /^en/i.test(v.lang || ''));
        if (!en.length) return resolve(false);
        const voice = en.find((v) => /^en[-_](GB|US)/i.test(v.lang)) || en[0];
        const u = new window.SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.voice = voice;
        u.onend = () => resolve(true);
        u.onerror = () => resolve(true);
        synth.speak(u);
        // Safety net for browsers that never fire onend.
        later(r, readingMs(text) * 3 + 5000, () => resolve(true));
      });
    });
  }

  async function readAloud(r, sound) {
    if (run !== r) return;
    if (sound && !state.voice) return halt('Preview finished.');
    setCaption('Read aloud', verbatim);
    if (!sound) return later(r, readingMs(verbatim), () => halt('Preview finished.'));

    const spoke = await speakBrowser(r, verbatim);
    if (run !== r) return;
    if (!spoke) {
      const speakFallback = loadFallbackTTS();
      if (!speakFallback) return halt(NO_VOICE_TEXT);
      await speakFallback(verbatim);
      if (run !== r) return;
    }
    halt('Preview finished.');
  }

  /** Start a playback. sound=false is the silent preview: same timeline and captions, no audio or vibration. */
  function start(sound) {
    halt();
    const r = { ctx: null, oscs: [], timers: [] };
    run = r;
    setPlaying(true);
    const isIphone = state.phone === 'iphone';

    if (sound && state.siren) {
      playTone(r);
      if (!isIphone && navigator.vibrate) {
        try { navigator.vibrate(PATTERN.slice()); } catch { /* unsupported */ }
      }
      if (isIphone && phoneEl) phoneEl.classList.add('pv-shake');
    }

    let sirenWait = 0;
    if (!sound || state.siren) sirenWait = SIREN_MS;
    if (sound) {
      setCaption(state.siren ? 'Siren playing' : 'Siren is off');
    } else {
      setCaption('Silent preview', 'No sound or vibration.');
    }
    later(r, sirenWait, () => readAloud(r, sound));
  }

  function teardown(r) {
    r.timers.forEach((id) => clearTimeout(id));
    r.timers = [];
    r.oscs.forEach((o) => { try { o.stop(); } catch { /* not started */ } });
    r.oscs = [];
    if (r.ctx) {
      r.ctx.close().catch(() => {});
      r.ctx = null;
    }
    try { navigator.vibrate(0); } catch { /* unsupported */ }
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch { /* unsupported */ }
    if (phoneEl) phoneEl.classList.remove('pv-shake');
  }

  /** Stop playback if running. msg, when given, is shown as the caption status. */
  function halt(msg) {
    if (!run) return;
    const r = run;
    run = null;
    teardown(r);
    setPlaying(false);
    if (msg) setCaption(msg, '');
  }

  // ---- Keyboard, focus and route handling ------------------------------------
  function trap(e) {
    const scope = warnWrap.hidden ? overlay : warnWrap.querySelector('.pv-warn');
    const items = [...scope.querySelectorAll('button, input')]
      .filter((el) => !el.disabled && !el.closest('[hidden]'));
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const inside = scope.contains(document.activeElement);
    if (e.shiftKey && (!inside || document.activeElement === first)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
      e.preventDefault();
      first.focus();
    }
  }

  function onKeydown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (!warnWrap.hidden) return closeWarn();
      if (run) return halt('Stopped.');
      return close();
    }
    if (e.key === 'Tab') trap(e);
  }

  const onRouteChange = () => close();
  const onPageHide = () => halt('Stopped.');
  const onVisibility = () => { if (document.hidden) halt('Stopped.'); };

  function close() {
    if (closed) return;
    closed = true;
    halt();
    document.removeEventListener('keydown', onKeydown);
    window.removeEventListener('hashchange', onRouteChange);
    window.removeEventListener('popstate', onRouteChange);
    window.removeEventListener('pagehide', onPageHide);
    document.removeEventListener('visibilitychange', onVisibility);
    overlay.remove();
    document.body.style.overflow = prevOverflow;
    if (activePreview === api) activePreview = null;
    if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
      previouslyFocused.focus({ preventScroll: true });
    }
  }

  const api = { close };

  // ---- Mount ------------------------------------------------------------
  buildPhone();
  refreshChips();
  setPlaying(false);
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', onKeydown);
  window.addEventListener('hashchange', onRouteChange);
  window.addEventListener('popstate', onRouteChange);
  window.addEventListener('pagehide', onPageHide);
  document.addEventListener('visibilitychange', onVisibility);
  activePreview = api;
  overlay.focus();
}
