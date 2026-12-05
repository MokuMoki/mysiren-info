// Preview alert: a mock iPhone or Android phone that replays an alert.
// Play always opens a warning first. Alert text is set only via textContent, never altered.
//
// What plays, per platform (sources: AOSP CellBroadcastReceiver, main branch):
// - Android: every emergency channel uses AlertType DEFAULT unless the carrier config says otherwise,
//   which plays the alert tone (CellBroadcastAlertAudio: TEST and DEFAULT → default_tone), vibrates with
//   default_vibration_pattern, then after a 1 s pause reads the text aloud (enable_alert_speech_default=true;
//   speech is not gated by alert type). Channels marked type=info (public safety, e.g. all-clear notices)
//   use the notification sound instead of the alarm tone, and are still read aloud.
// - iPhone: the alert tone and vibration; iOS does not read alerts aloud.
import { h, guessBrandSync } from './util.js';
import { t, tIn, intlTag, phoneLocale, localized } from './i18n.js';

const PATTERN = [0, 2000, 500, 1000, 500, 1000, 500, 2000, 500, 1000, 500, 1000]; // AOSP default_vibration_pattern
const TONE_HZ = [853, 960];
const TONE_GAIN = 0.25;
const RAMP_S = 0.01;
const SIREN_MS = PATTERN.reduce((a, b) => a + b, 0);
const SPEECH_PAUSE_MS = 1000; // AOSP PAUSE_DURATION_BEFORE_SPEAKING_MSEC

/** Sound per tier and platform. tone: 'siren' | 'chime' | null. voice: read aloud after the tone. */
const RULES = {
  android: {
    default: { tone: 'siren', voice: true },
    'Informational – All clear alert': { tone: 'chime', voice: true },
  },
  ios: {
    default: { tone: 'siren', voice: false },
  },
};
const rule = (platform, tier) => RULES[platform][tier] || RULES[platform].default;

let current = null; // the open preview's close()

function cssOnce() {
  if (document.querySelector('link[data-pv-css]')) return;
  document.head.append(h('link', { rel: 'stylesheet', href: new URL('../css/preview.css', import.meta.url).href, 'data-pv-css': '' }));
}

// The phones show Malaysia time, worded as a phone in the current language would (see LOCALES in js/i18n.js).
const TZ = 'Asia/Kuala_Lumpur';
// The drawn phones' own words and dates follow the Guide's phones: the iPhone in the site's language once its
// screens are translated, the Android phone in English until then (phoneLocale).
const myt = { format: (d) => new Intl.DateTimeFormat(intlTag(phoneLocale('ios'), 'ios'), { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d) };
const mytDate = { format: (d) => new Intl.DateTimeFormat(intlTag(phoneLocale('aosp'), 'android'), { timeZone: TZ, weekday: 'long', month: 'short', day: 'numeric' }).format(d) };
const mytDateIos = { format: (d) => new Intl.DateTimeFormat(intlTag(phoneLocale('ios'), 'ios'), { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' }).format(d) };

function androidTitle(alert, config) {
  const latin = (s) => s && /^[\x20-\x7E–—]+$/.test(s);
  const hdr = (alert.reports || []).find((r) => !/iphone/i.test(localized(r.device) || '') && latin(r.header_as_displayed));
  return hdr ? hdr.header_as_displayed : localized(config.tiers[alert.tier]?.android_stock_title) || alert.tier;
}

function statusBar(platform, when) {
  const time = myt.format(when);
  const icons = h('span', { class: 'pv-sb-icons' },
    h('span', { class: 'pv-ico-signal' }, h('i'), h('i'), h('i'), h('i')),
    h('span', { class: 'pv-ico-wifi' }),
    h('span', { class: 'pv-ico-batt' }, h('i')));
  return platform === 'ios'
    ? h('div', { class: 'pv-sb pv-sb--ios' }, h('span', { class: 'pv-sb-carrier', text: 'MY' }), icons)
    : h('div', { class: 'pv-sb pv-sb--android' }, h('span', { text: time }), icons);
}

// Phones break a run too long for the line (e.g. "diperlukan_____") at the edge with a hyphen,
// instead of moving the whole run to a new line. Soft hyphens (invisible unless a break happens there)
// inside runs of 15+ characters do the same here. Display only: the stored text is unchanged.
const SHY = '­';
const softBreak = (s) => s.replace(/\S{15,}/g, (w) => [...w].join(SHY));

const notReal = () => h('span', { class: 'pv-notreal', text: t('pv.phone.not_real') });

// Simple generic glyphs (24×24, white strokes). No brand logos. Static markup, parsed with DOMParser.
const GLYPHS = {
  torch: '<path d="M8 2h8v4l-2 3v12a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V9L8 6z" fill="currentColor"/><circle cx="12" cy="13" r="1.3" fill="#555"/>',
  camera: '<path d="M4 7h3.2l1.6-2h6.4l1.6 2H20a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" fill="currentColor"/><circle cx="12" cy="13" r="3.6" fill="#555"/><circle cx="12" cy="13" r="2.2" fill="currentColor"/>',
  phone: '<path d="M6.6 3.5 9 3l1.6 4-2 1.4a11 11 0 0 0 7 7l1.4-2 4 1.6-.5 2.4a2 2 0 0 1-2 1.6C10.6 19 5 13.4 5 5.5a2 2 0 0 1 1.6-2z" fill="currentColor"/>',
  messages: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" fill="currentColor"/>',
  browser: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  gallery: '<rect x="3.5" y="5" width="17" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m6 17 4-5 3 3.5 2-2.5 3 4z" fill="currentColor"/><circle cx="15.5" cy="9" r="1.5" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5.5l3.5 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 10h16M8 3.5v4M16 3.5v4" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="13" width="3" height="3" fill="currentColor"/>',
  settings: '<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M5.5 18.5l2.1-2.1M16.4 7.6l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  maps: '<path d="M12 2.5a6.5 6.5 0 0 0-6.5 6.5c0 4.8 6.5 12.5 6.5 12.5s6.5-7.7 6.5-12.5A6.5 6.5 0 0 0 12 2.5z" fill="currentColor"/><circle cx="12" cy="9" r="2.4" fill="#555"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
};
function glyph(name, size = 22) {
  const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${GLYPHS[name]}</svg>`, 'image/svg+xml');
  const svg = document.importNode(doc.documentElement, true);
  svg.setAttribute('width', size); svg.setAttribute('height', size); svg.setAttribute('aria-hidden', 'true');
  return svg;
}

function iosScreen(alert, config) {
  const now = new Date(alert.issued_at); // the phone shows the time the alert arrived
  const banner = h('div', { class: 'pv-ios-banner', role: 'group', 'aria-label': t('pv.phone.ios_aria') },
    h('span', { class: 'pv-ios-icon', 'aria-hidden': 'true' }),
    h('div', { class: 'pv-ios-main' },
      h('div', { class: 'pv-ios-top' }, h('strong', { text: localized(config.tiers[alert.tier]?.ios_title) || alert.tier }), h('span', { text: t('pv.phone.now') })),
      h('div', { class: 'pv-ios-body', text: softBreak(alert.message.verbatim) })));
  // Tap the banner to slide it left and reveal Clear (as on iOS); Clear dismisses it.
  const swipe = h('div', { class: 'pv-ios-swipe' },
    h('button', { type: 'button', class: 'pv-ios-clear', text: t('pv.phone.clear'), tabindex: '-1' }), banner);
  return {
    screen: h('div', { class: 'pv-screen pv-screen--ios' },
      h('div', { class: 'pv-island' }),
      statusBar('ios', now),
      h('div', { class: 'pv-ios-date', text: mytDateIos.format(now) }),
      h('div', { class: 'pv-ios-clock', text: myt.format(now) }),
      swipe,
      h('div', { class: 'pv-ios-bottom' }, h('span', { class: 'pv-ios-btn' }, glyph('torch')), h('span', { class: 'pv-ios-btn' }, glyph('camera'))),
      notReal(),
      h('div', { class: 'pv-homebar' })),
    popup: swipe,
  };
}

function androidScreen(alert, config) {
  const now = new Date(alert.issued_at); // the phone shows the time the alert arrived
  const dialog = h('div', { class: 'pv-and-dialog', role: 'group', 'aria-label': t('pv.phone.android_aria') },
    h('div', { class: 'pv-and-head' }, h('span', { class: 'pv-and-icon', 'aria-hidden': 'true' }), h('strong', { text: androidTitle(alert, config) })),
    h('div', { class: 'pv-and-body', text: softBreak(alert.message.verbatim) }),
    h('button', { type: 'button', class: 'pv-and-ok', text: tIn(phoneLocale('aosp'), 'pv.phone.ok'), tabindex: '-1' }));
  const app = ([g, c]) => h('span', { class: 'pv-app', style: `--c:${c}` }, glyph(g, 22));
  return {
    screen: h('div', { class: 'pv-screen pv-screen--android' },
      h('div', { class: 'pv-punch' }),
      statusBar('android', now),
      h('div', { class: 'pv-and-glance' }, h('span', { text: mytDate.format(now) }), h('span', { class: 'pv-and-weather', text: t('pv.phone.weather') })),
      h('div', { class: 'pv-and-grid' }, [['clock', '#5b7fd1'], ['calendar', '#2f9e8f'], ['gallery', '#e0884e'], ['settings', '#6f7782']].map(app)),
      h('div', { class: 'pv-and-search' }, h('span', { class: 'pv-and-g', text: 'G' }), h('span', { class: 'pv-and-mic' }, glyph('mic', 18))),
      h('div', { class: 'pv-and-dock' }, [['phone', '#3fa66b'], ['messages', '#3b82f6'], ['browser', '#e2574c'], ['camera', '#4b5563']].map(app)),
      notReal(),
      h('div', { class: 'pv-homebar pv-homebar--android' }),
      h('div', { class: 'pv-scrim' }),
      dialog),
    popup: dialog,
  };
}

export function openPreview(alert, ctx) {
  if (current) current();
  cssOnce();
  const config = ctx.config;
  let platform = guessBrandSync() === 'iphone' ? 'ios' : 'android';
  let run = null; // the current playback {ctx, oscs, timers}
  const prevFocus = document.activeElement;

  const caption = h('p', { class: 'pv-caption', 'aria-live': 'polite' });
  const what = h('p', { class: 'pv-what' });
  const phoneWrap = h('div', { class: 'pv-phone-wrap' });
  const stopBtn = h('button', { type: 'button', class: 'pv-stop', text: t('pv.stop'), hidden: true });
  const playBtn = h('button', { type: 'button', class: 'pv-btn pv-btn-danger', text: t('pv.play') });
  const silentBtn = h('button', { type: 'button', class: 'pv-btn', text: t('pv.silent') });
  const chips = ['ios', 'android'].map((k) =>
    h('button', { type: 'button', class: 'chip', 'data-k': k, text: t('pv.platform.' + k) }));
  let phone, popup;

  function describe() {
    const r = rule(platform, alert.tier);
    const tone = r.tone === 'siren' || r.tone === 'chime' ? r.tone : 'none';
    what.textContent = t(`pv.what.${tone}.${r.voice ? 'voice' : 'novoice'}`, { device: t('pv.device.' + platform) });
  }

  function renderPhone() {
    const built = platform === 'ios' ? iosScreen(alert, config) : androidScreen(alert, config);
    popup = built.popup;
    phone = h('div', { class: `pv-phone pv-phone--${platform}` }, built.screen);
    phoneWrap.replaceChildren(phone, stopBtn);
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.k === platform)));
    describe();
    caption.textContent = t('pv.caption.title_differs');
    requestAnimationFrame(() => fitPopup());
    wireDismiss();
  }

  // While an alert is playing, the user can dismiss it like on a phone; that is the same as Stop.
  function wireDismiss() {
    const screen = phone.querySelector('.pv-screen');
    const dismiss = (e) => { e.stopPropagation(); if (!run) return; screen.classList.add('pv-dismissed'); popup.classList.remove('pv-open'); halt(t('pv.caption.dismissed')); };
    if (platform === 'ios') {
      popup.querySelector('.pv-ios-banner').addEventListener('click', () => { if (run) popup.classList.toggle('pv-open'); });
      popup.querySelector('.pv-ios-clear').addEventListener('click', dismiss);
    } else {
      popup.querySelector('.pv-and-ok').addEventListener('click', dismiss);
    }
  }
  chips.forEach((c) => c.addEventListener('click', () => { if (!run) { platform = c.dataset.k; renderPhone(); } }));

  // Grow the pop-up to show the whole message; if it would overflow the screen, shrink the text until it fits.
  function fitPopup() {
    const screen = phone.querySelector('.pv-screen');
    const body = popup.querySelector('.pv-ios-body, .pv-and-body');
    const room = screen.clientHeight - (platform === 'ios' ? popup.offsetTop + 92 : 24);
    for (let px = platform === 'ios' ? 11.5 : 12.5; px >= 7; px -= 0.5) {
      body.style.fontSize = px + 'px';
      if (popup.offsetHeight <= room) break;
    }
  }
  const onResize = () => fitPopup();
  window.addEventListener('resize', onResize);

  // ---- Warning dialog (shown on every Play; the tick is never remembered) ----
  const tick = h('input', { type: 'checkbox', id: 'pv-tick' });
  const confirmBtn = h('button', { type: 'button', class: 'pv-btn pv-btn-danger', text: t('pv.warn.play'), disabled: true });
  const cancelBtn = h('button', { type: 'button', class: 'pv-btn', text: t('pv.warn.cancel') });
  const warn = h('div', { class: 'pv-warn', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'pv-warn-t', hidden: true },
    h('div', { class: 'pv-warn-box' },
      h('p', { id: 'pv-warn-t' }, h('strong', { text: t('pv.warn.title') })),
      h('p', { text: t('pv.warn.body') }),
      h('label', { class: 'pv-tick' }, tick, t('pv.warn.tick')),
      h('div', { class: 'pv-warn-actions' }, cancelBtn, confirmBtn)));
  tick.addEventListener('change', () => { confirmBtn.disabled = !tick.checked; });
  const openWarn = () => { tick.checked = false; confirmBtn.disabled = true; warn.hidden = false; cancelBtn.focus(); };
  const closeWarn = () => { warn.hidden = true; playBtn.focus(); };
  cancelBtn.addEventListener('click', closeWarn);
  confirmBtn.addEventListener('click', () => { if (!tick.checked) return; warn.hidden = true; start(true); });
  playBtn.addEventListener('click', openWarn);
  silentBtn.addEventListener('click', () => start(false));
  stopBtn.addEventListener('click', () => halt(t('pv.caption.stopped')));

  // ---- Playback ----
  const later = (r, ms, fn) => r.timers.push(setTimeout(() => { if (run === r) fn(); }, ms));

  function playSiren(r) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const ac = (r.ctx = new C());
    ac.resume?.().catch(() => {});
    const gain = ac.createGain();
    gain.gain.value = 0;
    gain.connect(ac.destination);
    const t0 = ac.currentTime + 0.05;
    let t = t0;
    PATTERN.forEach((ms, i) => {
      const d = ms / 1000;
      if (i % 2 === 1) { // odd steps are "on", as in navigator.vibrate patterns
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(TONE_GAIN, t + RAMP_S);
        gain.gain.setValueAtTime(TONE_GAIN, t + d - RAMP_S);
        gain.gain.linearRampToValueAtTime(0, t + d);
      }
      t += d;
    });
    for (const f of TONE_HZ) {
      const o = ac.createOscillator();
      o.type = 'sine'; o.frequency.value = f; o.connect(gain);
      o.start(t0); o.stop(t0 + SIREN_MS / 1000 + 0.1);
      r.oscs.push(o);
    }
  }

  function playChime(r) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const ac = (r.ctx = new C());
    ac.resume?.().catch(() => {});
    [[880, 0], [660, 0.25]].forEach(([f, at]) => {
      const g = ac.createGain(); g.connect(ac.destination);
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g);
      const s = ac.currentTime + 0.05 + at;
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.2, s + 0.02); g.gain.exponentialRampToValueAtTime(0.001, s + 0.6);
      o.start(s); o.stop(s + 0.65); r.oscs.push(o);
    });
  }

  function voices(synth) {
    return new Promise((res) => {
      const v = synth.getVoices();
      if (v.length) return res(v);
      const done = () => res(synth.getVoices());
      synth.addEventListener('voiceschanged', done, { once: true });
      setTimeout(done, 1000);
    });
  }

  async function speak(r) {
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) return false;
    const en = (await voices(synth)).filter((v) => /^en/i.test(v.lang || ''));
    if (run !== r) return true;
    if (!en.length) return false;
    const u = new SpeechSynthesisUtterance(alert.message.verbatim);
    u.lang = 'en-US';
    u.voice = en.find((v) => /^en[-_](GB|US)/i.test(v.lang)) || en[0];
    return new Promise((res) => {
      u.onend = () => res(true); u.onerror = () => res(true);
      synth.speak(u);
      later(r, alert.message.verbatim.length * 90 + 8000, () => res(true));
    });
  }

  function start(sound) {
    halt();
    const r = { ctx: null, oscs: [], timers: [] };
    run = r;
    const rl = rule(platform, alert.tier);
    setPlaying(true);
    phone.querySelector('.pv-screen').classList.remove('pv-dismissed');
    popup.classList.remove('pv-open', 'pv-in'); void popup.offsetWidth; popup.classList.add('pv-in');
    popup.querySelectorAll('button').forEach((b) => b.removeAttribute('tabindex'));
    let toneMs = 0;
    if (rl.tone === 'siren') {
      toneMs = SIREN_MS;
      if (sound) {
        playSiren(r);
        if (platform === 'android' && navigator.vibrate) { try { navigator.vibrate(PATTERN.slice()); } catch { /* unsupported */ } }
      }
      phone.classList.add('pv-buzz');
      caption.textContent = t(sound ? 'pv.caption.siren' : 'pv.caption.siren_silent');
    } else if (rl.tone === 'chime') {
      toneMs = 800;
      if (sound) playChime(r);
      caption.textContent = t(sound ? 'pv.caption.chime' : 'pv.caption.chime_silent');
    }
    later(r, toneMs, async () => {
      phone.classList.remove('pv-buzz');
      if (!rl.voice) return halt(t('pv.caption.finished'));
      later(r, SPEECH_PAUSE_MS, async () => {
        if (!sound) {
          caption.textContent = t('pv.caption.voice_silent');
          return later(r, Math.min(15000, alert.message.verbatim.length * 60), () => halt(t('pv.caption.finished')));
        }
        caption.textContent = t('pv.caption.voice');
        const ok = await speak(r);
        if (run !== r) return;
        halt(t(ok ? 'pv.caption.finished' : 'pv.caption.no_voice'));
      });
    });
  }

  function halt(msg) {
    if (!run) return;
    const r = run; run = null;
    r.timers.forEach(clearTimeout);
    r.oscs.forEach((o) => { try { o.stop(); } catch { /* not started */ } });
    r.ctx?.close().catch(() => {});
    try { navigator.vibrate?.(0); } catch { /* unsupported */ }
    try { window.speechSynthesis?.cancel(); } catch { /* unsupported */ }
    phone?.classList.remove('pv-buzz');
    popup?.classList.remove('pv-open');
    popup?.querySelectorAll('button').forEach((b) => b.setAttribute('tabindex', '-1'));
    setPlaying(false);
    if (msg) caption.textContent = msg;
  }

  function setPlaying(on) {
    stopBtn.hidden = !on;
    playBtn.disabled = silentBtn.disabled = on;
    chips.forEach((c) => { c.disabled = on; });
    if (on) stopBtn.focus();
  }

  // ---- Overlay ----
  const closeBtn = h('button', { type: 'button', class: 'pv-close', 'aria-label': t('pv.close'), text: '×' });
  const overlay = h('div', { class: 'pv-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('pv.title'), tabindex: '-1' },
    h('div', { class: 'pv-panel' },
      h('div', { class: 'pv-head' }, h('div', {}, h('h2', { text: t('pv.title') }), h('div', { class: 'pv-sub', text: alert.id })), closeBtn),
      h('div', { class: 'pv-controls' }, h('span', { class: 'pv-group' }, ...chips), h('span', { class: 'pv-group' }, playBtn, silentBtn)),
      what, phoneWrap, caption),
    warn);

  const onKey = (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    if (!warn.hidden) return closeWarn();
    if (run) return halt(t('pv.caption.stopped'));
    close();
  };
  const onRoute = () => close();
  const onHide = () => { if (document.visibilityState === 'hidden') halt(t('pv.caption.stopped')); };

  function close() {
    halt();
    overlay.remove();
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('hashchange', onRoute);
    window.removeEventListener('popstate', onRoute);
    window.removeEventListener('pagehide', onRoute);
    document.removeEventListener('mysiren:locale', onRoute);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onHide);
    document.body.style.overflow = '';
    current = null;
    prevFocus?.focus?.();
  }
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay && !run) close(); });
  document.addEventListener('keydown', onKey);
  window.addEventListener('hashchange', onRoute);
  window.addEventListener('popstate', onRoute);
  window.addEventListener('pagehide', onRoute);
  document.addEventListener('mysiren:locale', onRoute); // a language change re-renders the page: stop and close
  document.addEventListener('visibilitychange', onHide);

  renderPhone();
  document.body.append(overlay);
  document.body.style.overflow = 'hidden';
  overlay.focus();
  current = close;
}
