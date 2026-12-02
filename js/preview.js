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

const WARN_BODY = "A loud siren plays for about 10 seconds, the phone may vibrate, and a voice reads the message aloud. People nearby may think it is a real alert. Don't play it in public, on public transport, or near anyone who could be alarmed. Lower your volume first.";

let current = null; // the open preview's close()

function cssOnce() {
  if (document.querySelector('link[data-pv-css]')) return;
  document.head.append(h('link', { rel: 'stylesheet', href: new URL('../css/preview.css', import.meta.url).href, 'data-pv-css': '' }));
}

const myt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const mytDate = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kuala_Lumpur', weekday: 'long', month: 'short', day: 'numeric' });
const mytDateIos = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', weekday: 'short', day: 'numeric', month: 'short' });

function androidTitle(alert, config) {
  const latin = (s) => s && /^[\x20-\x7E–—]+$/.test(s);
  const hdr = (alert.reports || []).find((r) => !/iphone/i.test(r.device || '') && latin(r.header_as_displayed));
  return hdr ? hdr.header_as_displayed : config.tiers[alert.tier]?.android_stock_title || alert.tier;
}

function statusBar(platform) {
  const time = myt.format(new Date());
  const icons = h('span', { class: 'pv-sb-icons' },
    h('span', { class: 'pv-ico-signal' }, h('i'), h('i'), h('i'), h('i')),
    h('span', { class: 'pv-ico-wifi' }),
    h('span', { class: 'pv-ico-batt' }, h('i')));
  return platform === 'ios'
    ? h('div', { class: 'pv-sb pv-sb--ios' }, h('span', { class: 'pv-sb-carrier', text: 'MY' }), icons)
    : h('div', { class: 'pv-sb pv-sb--android' }, h('span', { text: time }), icons);
}

const ribbon = () => h('span', { class: 'pv-notreal', text: 'NOT REAL' });

function iosScreen(alert, config) {
  const now = new Date();
  const banner = h('div', { class: 'pv-ios-banner', role: 'group', 'aria-label': 'Mock iPhone alert' },
    ribbon(),
    h('span', { class: 'pv-ios-icon', 'aria-hidden': 'true' }),
    h('div', { class: 'pv-ios-main' },
      h('div', { class: 'pv-ios-top' }, h('strong', { text: config.tiers[alert.tier]?.ios_title || alert.tier }), h('span', { text: 'now' })),
      h('div', { class: 'pv-ios-body', text: alert.message.verbatim })));
  return {
    screen: h('div', { class: 'pv-screen pv-screen--ios' },
      h('div', { class: 'pv-island' }),
      statusBar('ios'),
      h('div', { class: 'pv-ios-date', text: mytDateIos.format(now) }),
      h('div', { class: 'pv-ios-clock', text: myt.format(now) }),
      banner,
      h('div', { class: 'pv-ios-bottom' }, h('span', { class: 'pv-ios-btn pv-ios-btn--torch' }), h('span', { class: 'pv-ios-btn pv-ios-btn--cam' })),
      h('div', { class: 'pv-homebar' })),
    popup: banner,
  };
}

function androidScreen(alert, config) {
  const now = new Date();
  const dialog = h('div', { class: 'pv-and-dialog', role: 'group', 'aria-label': 'Mock Android alert' },
    ribbon(),
    h('div', { class: 'pv-and-head' }, h('span', { class: 'pv-and-icon', 'aria-hidden': 'true' }), h('strong', { text: androidTitle(alert, config) })),
    h('div', { class: 'pv-and-body', text: alert.message.verbatim }),
    h('div', { class: 'pv-and-ok', text: 'OK' }));
  const app = (c) => h('span', { class: 'pv-app', style: `--c:${c}` });
  return {
    screen: h('div', { class: 'pv-screen pv-screen--android' },
      h('div', { class: 'pv-punch' }),
      statusBar('android'),
      h('div', { class: 'pv-and-glance' }, h('span', { text: mytDate.format(now) }), h('span', { class: 'pv-and-weather', text: '☁ 31°C' })),
      h('div', { class: 'pv-and-grid' }, ['#7cb6a8', '#e9a77c', '#8fa8de', '#d7c07a'].map(app)),
      h('div', { class: 'pv-and-search' }, h('span', { class: 'pv-and-g' }), h('span', { class: 'pv-and-mic' })),
      h('div', { class: 'pv-and-dock' }, ['#5f9ea0', '#c98a6b', '#7d8fc9', '#9fb36a'].map(app)),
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
  const stopBtn = h('button', { type: 'button', class: 'pv-stop', text: 'Stop', hidden: true });
  const playBtn = h('button', { type: 'button', class: 'pv-btn pv-btn-danger', text: 'Play' });
  const silentBtn = h('button', { type: 'button', class: 'pv-btn', text: 'Silent preview' });
  const chips = [['ios', 'iPhone'], ['android', 'Android']].map(([k, label]) =>
    h('button', { type: 'button', class: 'chip', 'data-k': k, text: label }));
  let phone, popup;

  function describe() {
    const r = rule(platform, alert.tier);
    const tone = r.tone === 'siren' ? 'the alert siren plays for about 9 seconds and the phone vibrates'
      : r.tone === 'chime' ? 'a notification sound plays' : 'no sound plays';
    what.textContent = `On ${platform === 'ios' ? 'an iPhone' : 'Android'}, for this alert type ${tone}`
      + (r.voice ? ', then a voice reads the message aloud (English voice).' : '. iPhones don’t read alerts aloud.');
  }

  function renderPhone() {
    const built = platform === 'ios' ? iosScreen(alert, config) : androidScreen(alert, config);
    popup = built.popup;
    phone = h('div', { class: `pv-phone pv-phone--${platform}` }, built.screen);
    phoneWrap.replaceChildren(phone, stopBtn);
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.k === platform)));
    describe();
    caption.textContent = 'Title on your phone may differ by OS version.';
  }
  chips.forEach((c) => c.addEventListener('click', () => { if (!run) { platform = c.dataset.k; renderPhone(); } }));

  // ---- Warning dialog (shown on every Play; the tick is never remembered) ----
  const tick = h('input', { type: 'checkbox', id: 'pv-tick' });
  const confirmBtn = h('button', { type: 'button', class: 'pv-btn pv-btn-danger', text: 'Play preview', disabled: true });
  const cancelBtn = h('button', { type: 'button', class: 'pv-btn', text: 'Cancel' });
  const warn = h('div', { class: 'pv-warn', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'pv-warn-t', hidden: true },
    h('div', { class: 'pv-warn-box' },
      h('p', { id: 'pv-warn-t' }, h('strong', { text: 'This will sound like a real emergency alert.' })),
      h('p', { text: WARN_BODY }),
      h('label', { class: 'pv-tick' }, tick, " I'm not in a public place and I understand this is only a preview."),
      h('div', { class: 'pv-warn-actions' }, cancelBtn, confirmBtn)));
  tick.addEventListener('change', () => { confirmBtn.disabled = !tick.checked; });
  const openWarn = () => { tick.checked = false; confirmBtn.disabled = true; warn.hidden = false; cancelBtn.focus(); };
  const closeWarn = () => { warn.hidden = true; playBtn.focus(); };
  cancelBtn.addEventListener('click', closeWarn);
  confirmBtn.addEventListener('click', () => { if (!tick.checked) return; warn.hidden = true; start(true); });
  playBtn.addEventListener('click', openWarn);
  silentBtn.addEventListener('click', () => start(false));
  stopBtn.addEventListener('click', () => halt('Stopped.'));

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
    popup.classList.remove('pv-in'); void popup.offsetWidth; popup.classList.add('pv-in');
    let toneMs = 0;
    if (rl.tone === 'siren') {
      toneMs = SIREN_MS;
      if (sound) {
        playSiren(r);
        if (platform === 'android' && navigator.vibrate) { try { navigator.vibrate(PATTERN.slice()); } catch { /* unsupported */ } }
      }
      phone.classList.add('pv-buzz');
      caption.textContent = sound ? 'Alert siren playing…' : 'Silent preview: the siren would play now.';
    } else if (rl.tone === 'chime') {
      toneMs = 800;
      if (sound) playChime(r);
      caption.textContent = sound ? 'Notification sound…' : 'Silent preview: a notification sound would play now.';
    }
    later(r, toneMs, async () => {
      phone.classList.remove('pv-buzz');
      if (!rl.voice) return halt('Preview finished.');
      later(r, SPEECH_PAUSE_MS, async () => {
        if (!sound) {
          caption.textContent = 'Silent preview: the phone would now read the message aloud.';
          return later(r, Math.min(15000, alert.message.verbatim.length * 60), () => halt('Preview finished.'));
        }
        caption.textContent = 'Reading the message aloud…';
        const ok = await speak(r);
        if (run !== r) return;
        halt(ok ? 'Preview finished.' : 'No English voice is available in this browser.');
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
  const closeBtn = h('button', { type: 'button', class: 'pv-close', 'aria-label': 'Close preview', text: '×' });
  const overlay = h('div', { class: 'pv-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Preview alert', tabindex: '-1' },
    h('div', { class: 'pv-panel' },
      h('div', { class: 'pv-head' }, h('div', {}, h('h2', { text: 'Preview alert' }), h('div', { class: 'pv-sub', text: alert.id })), closeBtn),
      h('div', { class: 'pv-controls' }, h('span', { class: 'pv-group' }, ...chips), h('span', { class: 'pv-group' }, playBtn, silentBtn)),
      what, phoneWrap, caption),
    warn);

  const onKey = (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    if (!warn.hidden) return closeWarn();
    if (run) return halt('Stopped.');
    close();
  };
  const onRoute = () => close();
  const onHide = () => { if (document.visibilityState === 'hidden') halt('Stopped.'); };

  function close() {
    halt();
    overlay.remove();
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('hashchange', onRoute);
    window.removeEventListener('popstate', onRoute);
    window.removeEventListener('pagehide', onRoute);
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
  document.addEventListener('visibilitychange', onHide);

  renderPhone();
  document.body.append(overlay);
  document.body.style.overflow = 'hidden';
  overlay.focus();
  current = close;
}
