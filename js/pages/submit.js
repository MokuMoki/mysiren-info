// #/submit: a choice of two buttons. #/submit/screenshot shows only Tally form A;
// #/submit/raw shows only the adb raw-data guide and Tally form B. ?alert=<id> carries through.
// Exports the MySiren commands so tests/cblog.test.mjs can check them against CLAUDE.md.
import { h, setTitle, pageHead, alertHref, copyText, fmtDateTime } from '../util.js';
import { parse, markKnown } from '../cblog.js';
import { t, tn, localized } from '../i18n.js';
import { accordion } from './faq.js';

// A collapsible step, using the FAQ page's row style and animation.
const stepRow = (title, ...body) => h('details', { class: 'faq step-row' }, h('summary', { text: title }), h('div', {}, ...body));

// Byte-for-byte copies of the two blocks under "## The MySiren command" in CLAUDE.md.
// String.raw keeps \033, \n and $( literal. Do not edit one without the other.
export const CMD_WINDOWS = String.raw`$o = adb shell 'echo MYSIREN-LOG v1; echo device: $(getprop ro.product.manufacturer) $(getprop ro.product.model); echo android: $(getprop ro.build.version.release); echo network: $(getprop gsm.operator.alpha); echo phone_time: $(date +%Y-%m-%dT%H:%M:%S%z); dumpsys activity service cellbroadcast | grep -e SERVICE -e SmsCbMessage | sed ''s/location=.*, serviceCategory=/location=[...], serviceCategory=/''; echo END' | Out-String; Set-Clipboard -Value $o; if ($o -match 'SmsCbMessage') { Write-Host 'Copied! Paste it into the MySiren form to submit.' -ForegroundColor Green } elseif ($o -match 'MYSIREN-LOG') { Write-Host 'Copied, but no alerts found. Has the phone restarted since the alert?' -ForegroundColor Yellow } else { Write-Host 'Could not read the phone. Run adb devices and accept the USB debugging prompt.' -ForegroundColor Red }`;

export const CMD_MAC = String.raw`o=$(adb shell 'echo MYSIREN-LOG v1; echo device: $(getprop ro.product.manufacturer) $(getprop ro.product.model); echo android: $(getprop ro.build.version.release); echo network: $(getprop gsm.operator.alpha); echo phone_time: $(date +%Y-%m-%dT%H:%M:%S%z); dumpsys activity service cellbroadcast | grep -e SERVICE -e SmsCbMessage | sed '\''s/location=.*, serviceCategory=/location=[...], serviceCategory=/'\''; echo END'); printf '%s\n' "$o" | pbcopy; if printf '%s' "$o" | grep -q SmsCbMessage; then printf '\033[32mCopied! Paste it into the MySiren form to submit.\033[0m\n'; elif printf '%s' "$o" | grep -q MYSIREN-LOG; then printf '\033[33mCopied, but no alerts found. Has the phone restarted since the alert?\033[0m\n'; else printf '\033[31mCould not read the phone. Run adb devices and accept the USB debugging prompt.\033[0m\n'; fi`;

// Linux: the macOS command with the clipboard tool swapped (X11 here, wl-copy on Wayland).
export const CMD_LINUX = CMD_MAC.replace('pbcopy', 'xclip -selection clipboard');

const TALLY_SCRIPT = 'https://tally.so/widgets/embed.js';
const OS_KEYS = ['windows', 'mac', 'linux'];
const CMDS = { windows: CMD_WINDOWS, mac: CMD_MAC, linux: CMD_LINUX };

// Install steps per OS: submit.install.label.<step> and submit.install.<os>.<step>.
const ADB_INSTALL_STEPS = ['install', 'then', 'notfound'];

const EXAMPLE_OUTPUT = `MYSIREN-LOG v1
device: Xiaomi 2201117TG
android: 14
network: CelcomDigi,U Mobile
phone_time: 2026-12-02T11:30:05+0800
SERVICE com.google.android.cellbroadcastservice/... pid=8414 user=0
    2026-11-29T10:10:06.476507 - Dispatching emergency SMS CB, SmsCbMessage is: SmsCbMessage{geographicalScope=1, serialNumber=18848, ..., serviceCategory=4370, language=en, body=MySiren UJIAN. ..., received time=1795918206472, ...}
END`;

// Shared OS selection for every tab group on the page (Step 1 and Step 3).
let osGroups = [];
let osChoice = 'windows';

/** True on a phone or tablet, judged by the device, not the window size (iPadOS reports itself as a Mac). */
function isMobileDevice() {
  if (navigator.userAgentData?.mobile) return true;
  const ua = navigator.userAgent || '';
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return true;
  return /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
}

/** Pick Windows, macOS or Linux from the visitor's browser. Phones default to Windows. */
function detectOS() {
  const ua = navigator.userAgent || '';
  if (/Android|iPhone|iPad|iPod/i.test(ua)) return 'windows';
  const platform = navigator.userAgentData?.platform || navigator.platform || '';
  if (/Win/i.test(platform) || /Windows/i.test(ua)) return 'windows';
  if (/Mac/i.test(platform) || /Macintosh|Mac OS X/i.test(ua)) return 'mac';
  if (/Linux|X11|CrOS/i.test(platform + ' ' + ua)) return 'linux';
  return 'windows';
}

function selectOs(key) {
  osChoice = key;
  for (const g of osGroups) {
    for (const k of OS_KEYS) {
      g.buttons[k].setAttribute('aria-selected', String(k === key));
      g.buttons[k].tabIndex = k === key ? 0 : -1;
      g.panels[k].hidden = k !== key;
    }
  }
}

/** Tab bar plus one panel per OS. panels: {windows, mac, linux} nodes. */
function osTabs(panels) {
  const buttons = {};
  const bar = h('div', { class: 'tabs', role: 'tablist' });
  for (const k of OS_KEYS) {
    buttons[k] = h('button', {
      type: 'button', role: 'tab', text: t('submit.os.' + k),
      on: { click: () => selectOs(k) },
    });
    bar.append(buttons[k]);
    panels[k].setAttribute('role', 'tabpanel');
  }
  osGroups.push({ buttons, panels });
  return h('div', {}, bar, ...OS_KEYS.map((k) => panels[k]));
}

/** Text with `backticks` turned into <code>. Never used for alert text. Takes translated text (t()). */
function rich(str) {
  return str.split('`').map((part, i) => (i % 2 ? h('code', { text: part }) : part));
}

function adbInstallPanel(k) {
  return h('div', { class: 'os-panel' },
    ADB_INSTALL_STEPS.map((step) => h('p', {},
      h('strong', { text: t('submit.install.label_sep', { label: t('submit.install.label.' + step) }) }),
      rich(t(`submit.install.${k}.${step}`)))));
}

function cmdPanel(k) {
  const cmd = CMDS[k];
  const copyBtn = h('button', {
    type: 'button', class: 'btn btn-sm', text: t('submit.cmd.copy'),
    on: { click: (e) => copyText(cmd, e.currentTarget) },
  });
  return h('div', { class: 'os-panel' },
    h('p', {}, rich(t('submit.cmd.' + k))),
    h('div', { class: 'cmd-bar' }, copyBtn),
    h('pre', { class: 'verbatim cmd', text: cmd }));
}

/** The alert's title and exact message, so the visitor can check it matches their screenshot.
 *  Text is set with textContent only, never changed. */
function alertSummary(alert) {
  return h('div', { class: 'submit-summary' },
    h('dl', { class: 'submit-summary-list' },
      h('dt', { text: t('submit.alert_title') }),
      h('dd', { text: alert.tier }),
      h('dt', { text: t('submit.alert_message') }),
      h('dd', null, h('pre', { class: 'verbatim verbatim-box', text: alert.message.verbatim }))));
}

/**
 * Tally embed for one form. formId is from site.config.json: a plain ID (one form for every language) or
 * { en: '…', ms: '…', zh: '…' }, one form per language with English as the fallback. Pending: the Malay and
 * Chinese forms (docs/I18N.md, "Tally forms").
 * The iframe gets its src from loadTallyEmbeds. A placeholder covers it until the form loads; if it never does,
 * offer a refresh, which keeps the alert_id in the URL.
 */
function tallyEmbed(tally, formId, title, alertId) {
  const src = `https://tally.so/embed/${encodeURIComponent(localized(formId))}?${tally.embed_params}` +
    `&alert_id=${encodeURIComponent(alertId || '')}` +
    `&page_url=${encodeURIComponent(location.href)}`;
  const frame = h('iframe', {
    'data-tally-src': src, width: '100%', height: '400',
    frameborder: '0', title, class: 'tally-embed',
  });
  const status = h('p', { class: 'tally-status', 'aria-live': 'polite' },
    h('span', { class: 'tally-spinner', 'aria-hidden': 'true' }), t('submit.form.loading'));
  const holder = h('div', { class: 'tally-placeholder' }, status);
  const wrap = h('div', { class: 'tally-wrap is-loading' }, frame, holder);

  const loaded = () => { wrap.classList.remove('is-loading', 'is-failed'); clearTimeout(timer); };
  frame.addEventListener('load', () => { if (frame.getAttribute('src')) loaded(); });
  const timer = setTimeout(() => {
    if (!wrap.classList.contains('is-loading') || !wrap.isConnected) return;
    wrap.classList.add('is-failed');
    holder.replaceChildren(
      h('p', { class: 'tally-status', text: t('submit.form.failed') }),
      h('p', { class: 'small muted', text: t('submit.form.failed_sub') }),
      h('button', { type: 'button', class: 'btn', text: t('submit.form.refresh'), on: { click: () => location.reload() } }));
  }, 6000);
  return wrap;
}

/** Load Tally's embed script once, then make it fill the iframes. Falls back to a plain src. */
function loadTallyEmbeds(root) {
  const frames = [...root.querySelectorAll('iframe[data-tally-src]')];
  const showFallback = () => {
    for (const f of frames) {
      if (!f.getAttribute('src')) f.setAttribute('src', f.getAttribute('data-tally-src'));
    }
  };
  const ready = () => typeof window.Tally?.loadEmbeds === 'function';
  if (ready()) { window.Tally.loadEmbeds(); return; }

  let script = document.querySelector(`script[src="${TALLY_SCRIPT}"]`);
  if (!script) {
    script = document.createElement('script');
    script.src = TALLY_SCRIPT;
    script.async = true;
    document.head.append(script);
  }
  if (script.dataset.failed) { showFallback(); return; }
  script.addEventListener('load', () => {
    if (ready()) window.Tally.loadEmbeds(); else showFallback();
  }, { once: true });
  script.addEventListener('error', () => {
    script.dataset.failed = '1';
    showFallback();
  }, { once: true });
}

/** Parse the pasted text locally and show the result table. Nothing is sent anywhere. */
function checkOutput(input, out, alerts) {
  out.replaceChildren();
  if (!input.trim()) {
    out.append(h('p', { class: 'muted', text: t('submit.check.empty') }));
    return;
  }
  let parsed;
  try {
    parsed = markKnown(parse(input), alerts);
  } catch (err) {
    out.append(h('p', { class: 'result-err', text: t('submit.check.unreadable', { error: err.message }) }));
    return;
  }

  const hd = parsed.header;
  const network = (hd.network || []).join(', ') || '?';
  out.append(h('p', {},
    h('strong', { text: t('submit.check.phone') }),
    t('submit.check.phone_line', { device: hd.device || '?', android: hd.android || '?', network })));

  if (parsed.format !== 'MYSIREN-LOG v1') {
    out.append(h('p', { class: 'result-warn', text: t('submit.check.no_header') }));
  }
  if (!parsed.complete) {
    out.append(h('p', { class: 'result-warn', text: t('submit.check.no_end') }));
  }
  if (!parsed.messages.length) {
    out.append(h('p', { class: 'result-warn', text: t('submit.check.no_lines') }));
    return;
  }

  const heads = ['time', 'channel', 'serial', 'language', 'text', 'known'].map((k) => t('submit.check.col.' + k));
  out.append(h('div', { class: 'check-table-wrap' },
    h('table', { class: 'check-table' },
      h('thead', {}, h('tr', {}, heads.map((label) => h('th', { text: label })))),
      h('tbody', {}, parsed.messages.map((m) => h('tr', {},
        h('td', { text: fmtDateTime(m.received_at, 'second') }),
        h('td', { text: String(m.cbs_message_id) }),
        h('td', { text: String(m.serial_number) }),
        h('td', { text: m.language }),
        h('td', {}, h('span', { class: 'preview', text: m.verbatim })),
        h('td', {}, m.known_as
          ? h('span', {}, tn('submit.check.known', { link: h('a', { href: alertHref(m.known_as), text: m.known_as }) }))
          : h('span', { class: 'result-new', text: t('submit.check.new') }))))))));
}

// Static icons for the Submit choice buttons (written here, never from data).
const CHOICE_ICONS = {
  // Phone with an image on screen
  screenshot: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M10.5 5h3"/><rect x="9" y="8" width="6" height="7" rx=".8"/><path d="M9.5 14l2-2.2 1.4 1.4 1.1-1.1"/>',
  // Laptop connected to a phone
  raw: '<path d="M3 15V6.5A1.5 1.5 0 0 1 4.5 5h10A1.5 1.5 0 0 1 16 6.5V8"/><path d="M1.5 18h12"/><rect x="16" y="9" width="6" height="11" rx="1.3"/><path d="M5.5 9l2 1.8-2 1.8M9 12.6h3"/><path d="M13.5 18c1.5 0 1.5-2.5 2.5-2.5"/>',
};
function choiceIcon(key) {
  const doc = new DOMParser().parseFromString(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CHOICE_ICONS[key]}</svg>`,
    'image/svg+xml');
  return h('span', { class: 'submit-choice-icon' }, document.importNode(doc.documentElement, true));
}

export function render(root, ctx, params) {
  setTitle(t('submit.tab'));
  const { config, query } = ctx;
  const alerts = ctx.alerts ?? ctx.data?.alerts ?? [];
  osGroups = [];
  osChoice = detectOS();

  const alertId = query?.get('alert') || '';

  // Section 1: screenshot form
  // Banner naming the alert this evidence is for, on the choice page and both forms.
  const alert = alertId ? (ctx.data?.alerts || []).find((a) => a.id === alertId) : null;
  const prefill = () => (alertId
    ? h('div', { class: 'submit-for', role: 'note' },
      h('span', { class: 'submit-for-label', text: t('submit.for') }),
      h('span', { class: 'submit-for-alert' }, h('a', { href: alertHref(alertId), text: alertId })),
      alert ? h('span', { class: 'submit-for-time' }, t('submit.for_time', { when: fmtDateTime(alert.issued_at, alert.time_precision) })) : null,
      alert ? alertSummary(alert) : null)
    : null);
  const view = params?.[0] || '';
  const withAlert = (path) => path + (alertId ? '?alert=' + encodeURIComponent(alertId) : '');
  const back = h('p', { class: 'back-link' }, h('a', { href: withAlert('#/submit'), text: t('submit.back') }));

  // Choice page: two large buttons, no form loaded.
  if (view !== 'screenshot' && view !== 'raw') {
    const choice = (path, icon, title, pill, sub) => h('a', { class: 'submit-choice', href: withAlert(path) },
      choiceIcon(icon),
      h('span', { class: 'submit-choice-text' },
        h('span', { class: 'submit-choice-title' },
          h('strong', { text: title }),
          h('span', { class: 'submit-pill submit-pill--' + pill.kind, text: pill.text })),
        h('span', { class: 'submit-choice-sub', text: sub })));
    root.replaceChildren(h('div', { class: 'wrap' },
      h('div', { class: 'submit-page' },
        pageHead(t('submit.title'), t(alertId ? 'submit.sub.alert' : 'submit.sub')),
        prefill(),
        h('div', { class: 'submit-choices' },
          choice('#/submit/screenshot', 'screenshot', t('submit.choice.shot.title'), { kind: 'rec', text: t('submit.choice.shot.pill') },
            t('submit.choice.shot.sub')),
          choice('#/submit/raw', 'raw', t('submit.choice.raw.title'), { kind: 'adv', text: t('submit.choice.raw.pill') },
            t('submit.choice.raw.sub'))))));
    return;
  }

  const section1 = h('section', { id: 'screenshot' },
    pageHead(t('submit.choice.shot.title'), t('submit.choice.shot.sub')),
    prefill(),
    h('p', {}, t(alert ? 'submit.shot.intro.alert' : 'submit.shot.intro')),
    tallyEmbed(config.tally, config.tally.screenshot_form_id, t('submit.shot.form'), alertId));

  // Section 2: raw data
  const step1 = stepRow(t('submit.step1.title'),
    osTabs({ windows: adbInstallPanel('windows'), mac: adbInstallPanel('mac'), linux: adbInstallPanel('linux') }));

  const step2 = stepRow(t('submit.step2.title'),
    h('p', {}, rich(t('submit.step2.body'))));

  const resultMeanings = h('ul', { class: 'result-list' },
    [['ok', 'green'], ['warn', 'yellow'], ['err', 'red']].map(([cls, k]) =>
      h('li', {}, h('span', { class: 'result-' + cls, text: t(`submit.result.${k}`) }), t(`submit.result.${k}_text`))));

  const step3 = stepRow(t('submit.step3.title'),
    h('p', {}, t('submit.step3.intro')),
    resultMeanings,
    h('p', { class: 'small muted', text: t('submit.step3.variable') }),
    osTabs({ windows: cmdPanel('windows'), mac: cmdPanel('mac'), linux: cmdPanel('linux') }),
    stepRow(t('submit.example.title'),
      h('pre', { class: 'verbatim example', text: EXAMPLE_OUTPUT }),
      h('ul', { class: 'explain' },
        ['markers', 'header', 'time', 'dumpsys'].map((k) => h('li', {}, rich(t('submit.example.' + k)))))),
    h('p', {}, h('strong', { text: t('submit.nolines.strong') }), t('submit.nolines')),
    h('p', {}, h('strong', { text: t('submit.nocable.strong') }), rich(t('submit.nocable'))));

  // Step 4: check my output
  const input = h('textarea', { rows: '8', 'aria-label': t('submit.step4.aria'), placeholder: t('submit.step4.placeholder') });
  const checkOut = h('div', { class: 'check-out', 'aria-live': 'polite' });
  const checkBtn = h('button', {
    type: 'button', class: 'btn', text: t('submit.step4.check'),
    on: {
      click: () => {
        try {
          checkOutput(input.value, checkOut, alerts);
        } catch (err) {
          checkOut.replaceChildren(h('p', { class: 'result-err', text: t('submit.check.failed', { error: err.message }) }));
        }
      },
    },
  });
  const step4 = stepRow(t('submit.step4.title'),
    h('p', {}, t('submit.step4.intro')),
    input,
    h('div', { class: 'cmd-bar' }, checkBtn),
    checkOut);

  // Step 5: send it
  const step5 = stepRow(t('submit.step5.title'),
    h('p', {}, t('submit.step5.intro')),
    h('p', { class: 'small muted', text: t('submit.step5.privacy') }));
  const rawForm = tallyEmbed(config.tally, config.tally.adb_form_id, t('submit.raw.form'), alertId);

  const section2 = h('section', { id: 'raw' },
    pageHead(t('submit.choice.raw.title'), t('submit.choice.raw.sub')),
    prefill(),
    h('p', {}, t('submit.raw.intro')),
    isMobileDevice()
      ? h('div', { class: 'submit-note', role: 'note' },
        h('strong', { text: t('submit.raw.mobile.strong') }),
        t('submit.raw.mobile'),
        h('span', { class: 'muted', text: t('submit.raw.mobile.aside') }))
      : null,
    h('div', { class: 'step-list' },
    stepRow(t('submit.before.title'), h('ul', { class: 'explain' },
      h('li', {}, h('strong', { text: t('submit.before.restart.strong') }), t('submit.before.restart')),
      h('li', {}, t('submit.before.dev')),
      h('li', {}, rich(t('submit.before.usb'))),
      h('li', {}, t('submit.before.allow')))),
    step1,
    step2,
    step3,
    step4,
    step5),
    rawForm);
  accordion(section2);

  root.replaceChildren(h('div', { class: 'wrap' },
    h('div', { class: 'submit-page' }, back, view === 'raw' ? section2 : section1)));

  // Select the detected OS in every tab group now that all of them exist.
  if (view === 'raw') selectOs(osChoice);
  loadTallyEmbeds(root);
}
