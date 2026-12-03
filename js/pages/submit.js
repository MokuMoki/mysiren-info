// #/submit: a choice of two buttons. #/submit/screenshot shows only Tally form A;
// #/submit/raw shows only the adb raw-data guide and Tally form B. ?alert=<id> carries through.
// Exports the MySiren commands so tests/cblog.test.mjs can check them against CLAUDE.md.
import { h, setTitle, pageHead, alertHref, copyText, fmtDateTime } from '../util.js';
import { parse, markKnown } from '../cblog.js';
import { accordion } from './faq.js';

// A collapsible step, using the FAQ page's row style and animation.
const stepRow = (title, ...body) => h('details', { class: 'faq step-row' }, h('summary', { text: title }), h('div', {}, ...body));

// Byte-for-byte copies of the two blocks under "## The MySiren command" in CLAUDE.md.
// String.raw keeps \033, \n and $( literal. Do not edit one without the other.
export const CMD_WINDOWS = String.raw`$o = adb shell 'echo MYSIREN-LOG v1; echo device: $(getprop ro.product.manufacturer) $(getprop ro.product.model); echo android: $(getprop ro.build.version.release); echo network: $(getprop gsm.operator.alpha); echo phone_time: $(date +%Y-%m-%dT%H:%M:%S%z); dumpsys activity service cellbroadcast | grep -e SERVICE -e SmsCbMessage; echo END' | Out-String; Set-Clipboard -Value $o; if ($o -match 'SmsCbMessage') { Write-Host 'Copied! Paste it into the MySiren form to submit.' -ForegroundColor Green } elseif ($o -match 'MYSIREN-LOG') { Write-Host 'Copied, but no alerts found. Has the phone restarted since the alert?' -ForegroundColor Yellow } else { Write-Host 'Could not read the phone. Run adb devices and accept the USB debugging prompt.' -ForegroundColor Red }`;

export const CMD_MAC = String.raw`o=$(adb shell 'echo MYSIREN-LOG v1; echo device: $(getprop ro.product.manufacturer) $(getprop ro.product.model); echo android: $(getprop ro.build.version.release); echo network: $(getprop gsm.operator.alpha); echo phone_time: $(date +%Y-%m-%dT%H:%M:%S%z); dumpsys activity service cellbroadcast | grep -e SERVICE -e SmsCbMessage; echo END'); printf '%s\n' "$o" | pbcopy; if printf '%s' "$o" | grep -q SmsCbMessage; then printf '\033[32mCopied! Paste it into the MySiren form to submit.\033[0m\n'; elif printf '%s' "$o" | grep -q MYSIREN-LOG; then printf '\033[33mCopied, but no alerts found. Has the phone restarted since the alert?\033[0m\n'; else printf '\033[31mCould not read the phone. Run adb devices and accept the USB debugging prompt.\033[0m\n'; fi`;

// Linux: the macOS command with the clipboard tool swapped (X11 here, wl-copy on Wayland).
export const CMD_LINUX = CMD_MAC.replace('pbcopy', 'xclip -selection clipboard');

const TALLY_SCRIPT = 'https://tally.so/widgets/embed.js';
const OS_KEYS = ['windows', 'mac', 'linux'];
const OS_LABELS = { windows: 'Windows', mac: 'macOS', linux: 'Linux' };
const CMDS = { windows: CMD_WINDOWS, mac: CMD_MAC, linux: CMD_LINUX };

const ADB_INSTALL = {
  windows: [
    ['Install', 'Open PowerShell, then run `winget install -e --id Google.PlatformTools`.'],
    ['Then', 'Close PowerShell and open a new one, so it picks up `adb`. Check with `adb version`.'],
    ['If the phone isn\'t found', 'Install your brand\'s USB driver (Samsung USB Driver, Google USB Driver for Pixel).'],
  ],
  mac: [
    ['Install', 'Run `brew install android-platform-tools`.'],
    ['Then', 'Check with `adb version`.'],
    ['If the phone isn\'t found', 'Try another cable or port.'],
  ],
  linux: [
    ['Install', 'Debian/Ubuntu: `sudo apt install adb`. Fedora: `sudo dnf install android-tools`. Arch: `sudo pacman -S android-tools`.'],
    ['Then', 'Check with `adb version`.'],
    ['If the phone isn\'t found', 'Add the Android udev rules package (e.g. `android-sdk-platform-tools-common`), then reconnect.'],
  ],
};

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
      type: 'button', role: 'tab', text: OS_LABELS[k],
      on: { click: () => selectOs(k) },
    });
    bar.append(buttons[k]);
    panels[k].setAttribute('role', 'tabpanel');
  }
  osGroups.push({ buttons, panels });
  return h('div', {}, bar, ...OS_KEYS.map((k) => panels[k]));
}

/** Text with `backticks` turned into <code>. Never used for alert text. */
function rich(str) {
  return str.split('`').map((part, i) => (i % 2 ? h('code', { text: part }) : part));
}

function adbInstallPanel(k) {
  return h('div', { class: 'os-panel' },
    ADB_INSTALL[k].map(([label, body]) => h('p', {}, h('strong', { text: label + ': ' }), rich(body))));
}

function cmdPanel(k) {
  const cmd = CMDS[k];
  const copyBtn = h('button', {
    type: 'button', class: 'btn btn-sm', text: 'Copy',
    on: { click: (e) => copyText(cmd, e.currentTarget) },
  });
  const notes = {
    windows: 'Open PowerShell, paste the whole line and press Enter.',
    mac: 'Open Terminal, paste the whole line and press Enter. Not tested yet on macOS.',
    linux: 'Open a terminal, paste the whole line and press Enter. Needs xclip (X11). On Wayland, replace `xclip -selection clipboard` with `wl-copy`.',
  };
  return h('div', { class: 'os-panel' },
    h('p', {}, rich(notes[k])),
    h('div', { class: 'cmd-bar' }, copyBtn),
    h('pre', { class: 'verbatim cmd', text: cmd }));
}

/** The alert's title and exact message, so the visitor can check it matches their screenshot.
 *  Text is set with textContent only, never changed. */
function alertSummary(alert) {
  return h('div', { class: 'submit-summary' },
    h('dl', { class: 'submit-summary-list' },
      h('dt', { text: 'Alert title' }),
      h('dd', { text: alert.tier }),
      h('dt', { text: 'Alert message' }),
      h('dd', null, h('pre', { class: 'verbatim verbatim-box', text: alert.message.verbatim }))));
}

/** Tally embed for one form. The iframe gets its src from loadTallyEmbeds.
 *  A placeholder covers it until the form loads; if it never does, offer a refresh,
 *  which keeps the alert_id in the URL. */
function tallyEmbed(tally, formId, title, alertId) {
  const src = `https://tally.so/embed/${formId}?${tally.embed_params}` +
    `&alert_id=${encodeURIComponent(alertId || '')}` +
    `&page_url=${encodeURIComponent(location.href)}`;
  const frame = h('iframe', {
    'data-tally-src': src, width: '100%', height: '400',
    frameborder: '0', title, class: 'tally-embed',
  });
  const status = h('p', { class: 'tally-status', 'aria-live': 'polite' },
    h('span', { class: 'tally-spinner', 'aria-hidden': 'true' }), 'Loading the form…');
  const holder = h('div', { class: 'tally-placeholder' }, status);
  const wrap = h('div', { class: 'tally-wrap is-loading' }, frame, holder);

  const loaded = () => { wrap.classList.remove('is-loading', 'is-failed'); clearTimeout(timer); };
  frame.addEventListener('load', () => { if (frame.getAttribute('src')) loaded(); });
  const timer = setTimeout(() => {
    if (!wrap.classList.contains('is-loading') || !wrap.isConnected) return;
    wrap.classList.add('is-failed');
    holder.replaceChildren(
      h('p', { class: 'tally-status', text: 'The form didn’t load.' }),
      h('p', { class: 'small muted', text: 'Refreshing usually fixes it. Your link, including the alert, is kept.' }),
      h('button', { type: 'button', class: 'btn', text: 'Refresh the page', on: { click: () => location.reload() } }));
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
    out.append(h('p', { class: 'muted', text: 'Paste your output into the box first.' }));
    return;
  }
  let parsed;
  try {
    parsed = markKnown(parse(input), alerts);
  } catch (err) {
    out.append(h('p', { class: 'result-err', text: `Could not read this text (${err.message}).` }));
    return;
  }

  const hd = parsed.header;
  const network = (hd.network || []).join(', ') || '?';
  out.append(h('p', {},
    h('strong', { text: 'Phone: ' }),
    `${hd.device || '?'}, Android ${hd.android || '?'}, network ${network}`));

  if (parsed.format !== 'MYSIREN-LOG v1') {
    out.append(h('p', { class: 'result-warn', text: 'The MYSIREN-LOG v1 line is missing. Copy the whole output, from the first line.' }));
  }
  if (!parsed.complete) {
    out.append(h('p', { class: 'result-warn', text: 'The END line is missing, so the paste may be cut short. Copy again, from the first line to END.' }));
  }
  if (!parsed.messages.length) {
    out.append(h('p', { class: 'result-warn', text: 'No alert lines found. The phone may have restarted since the alert, or it uses a different service.' }));
    return;
  }

  const heads = ['Time (MYT)', 'Channel', 'Serial', 'Language', 'Start of text', 'On the site'];
  out.append(h('div', { class: 'check-table-wrap' },
    h('table', { class: 'check-table' },
      h('thead', {}, h('tr', {}, heads.map((t) => h('th', { text: t })))),
      h('tbody', {}, parsed.messages.map((m) => h('tr', {},
        h('td', { text: fmtDateTime(m.received_at, 'second') }),
        h('td', { text: String(m.cbs_message_id) }),
        h('td', { text: String(m.serial_number) }),
        h('td', { text: m.language }),
        h('td', {}, h('span', { class: 'preview', text: m.verbatim })),
        h('td', {}, m.known_as
          ? h('span', {}, 'On the site: ', h('a', { href: alertHref(m.known_as), text: m.known_as }))
          : h('span', { class: 'result-new', text: 'New' }))))))));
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
  setTitle('Submit');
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
      h('span', { class: 'submit-for-label', text: 'Submitting evidence for' }),
      h('span', { class: 'submit-for-alert' }, h('a', { href: alertHref(alertId), text: alertId })),
      alert ? h('span', { class: 'submit-for-time' }, 'Alert timestamp: ', fmtDateTime(alert.issued_at, alert.time_precision)) : null,
      alert ? alertSummary(alert) : null)
    : null);
  const view = params?.[0] || '';
  const withAlert = (path) => path + (alertId ? '?alert=' + encodeURIComponent(alertId) : '');
  const back = h('p', { class: 'back-link' }, h('a', { href: withAlert('#/submit'), text: '‹ Submit evidence' }));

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
        pageHead('Submit evidence', alertId ? 'Help confirm this alert with a screenshot or your phone’s broadcast data.' : 'Got an alert that isn’t listed yet, or one you can help confirm? Send a screenshot or your phone’s broadcast data.'),
        prefill(),
        h('div', { class: 'submit-choices' },
          choice('#/submit/screenshot', 'screenshot', 'Submit a screenshot', { kind: 'rec', text: 'Recommended' },
            'Works on any phone, takes a minute.'),
          choice('#/submit/raw', 'raw', 'Submit broadcast data', { kind: 'adv', text: 'Advanced' },
            'Requires an Android and a computer. Provide the exact broadcast content.')))));
    return;
  }

  const section1 = h('section', { id: 'screenshot' },
    pageHead('Submit a screenshot', 'Works on any phone, takes a minute.'),
    prefill(),
    alert
      ? h('p', {}, 'Send your screenshot of this alert with the form below. Your screenshot is linked to this alert, so you don’t need to type its title or message.')
      : h('p', {}, 'Have a screenshot of an alert? Send it with the form below, and include the alert title and text as shown. On Android, press and hold the alert to copy its text.'),
    tallyEmbed(config.tally, config.tally.screenshot_form_id, 'Screenshot submission form', alertId));

  // Section 2: raw data
  const step1 = stepRow('Step 1: install adb',
    osTabs({ windows: adbInstallPanel('windows'), mac: adbInstallPanel('mac'), linux: adbInstallPanel('linux') }));

  const step2 = stepRow('Step 2: check the connection',
    h('p', {}, rich('Run `adb devices`. It should list one device marked `device`. If it says `unauthorized`, accept the ADB request notification shown on the phone.')));

  const resultMeanings = h('ul', { class: 'result-list' },
    h('li', {}, h('span', { class: 'result-ok', text: 'Green' }), ' "Copied! Paste it into the MySiren form to submit." when alerts were found.'),
    h('li', {}, h('span', { class: 'result-warn', text: 'Yellow' }), ' "Copied, but no alerts found" when the phone answered but its log is empty, usually after a restart.'),
    h('li', {}, h('span', { class: 'result-err', text: 'Red' }), ' "Could not read the phone" when adb could not reach it.'));

  const step3 = stepRow('Step 3: run the data dump command',
    h('p', {}, 'It collects everything the submission needs into one block of text, copies it to the clipboard, and then prints a coloured result line:'),
    resultMeanings,
    h('p', { class: 'small muted', text: 'The output is stored in a variable before copying, so a failed run cannot leave an old clipboard in place and still show green.' }),
    osTabs({ windows: cmdPanel('windows'), mac: cmdPanel('mac'), linux: cmdPanel('linux') }),
    stepRow('What it outputs (example only)',
      h('pre', { class: 'verbatim example', text: EXAMPLE_OUTPUT }),
      h('ul', { class: 'explain' },
      h('li', {}, rich('`MYSIREN-LOG v1` and `END` mark the start and end, so a paste that got cut short is easy to spot.')),
      h('li', {}, rich('`device`, `android` and `network` replace the form questions about phone, OS version and carrier. `network` lists every SIM\'s operator name, comma-separated. An empty SIM slot leaves a trailing comma ("CelcomDigi,"), which the parser drops.')),
      h('li', {}, rich('`phone_time` shows the phone\'s clock and time zone when the command ran, to check the log\'s times against.')),
      h('li', {}, rich('`dumpsys activity service cellbroadcast` matches any cell broadcast service by partial name, so it also works where a maker renamed the package. `grep` keeps only the service header and the alert lines. IMEI, phone number and SIM IDs are never read. The script uses no double quotes on Windows, because Windows PowerShell 5.1 mangles them when passing arguments to adb.')))),
    h('p', {}, h('strong', { text: 'If no SmsCbMessage line appears: ' }),
      'the phone was restarted after the alert (the log is empty), or the maker keeps alerts in its own app. Submit the output anyway: the SERVICE lines show which service the phone uses, which helps the guide.'),
    h('p', {}, h('strong', { text: 'No cable? ' }),
      rich('On Android 11 or newer, use Wireless debugging in Developer options. Tap Pair device with pairing code, then run `adb pair <ip>:<port>` and `adb connect <ip>:<port>` with the numbers the phone shows. Steps 2 and 3 are then the same.')));

  // Step 4: check my output
  const input = h('textarea', { rows: '8', 'aria-label': 'Pasted MySiren output', placeholder: 'Paste the output here' });
  const checkOut = h('div', { class: 'check-out', 'aria-live': 'polite' });
  const checkBtn = h('button', {
    type: 'button', class: 'btn', text: 'Check',
    on: {
      click: () => {
        try {
          checkOutput(input.value, checkOut, alerts);
        } catch (err) {
          checkOut.replaceChildren(h('p', { class: 'result-err', text: `Something went wrong (${err.message}).` }));
        }
      },
    },
  });
  const step4 = stepRow('Step 4: check my output (optional)',
    h('p', {}, 'Paste the output into the box and press Check. Nothing is sent anywhere; this runs in your browser.'),
    input,
    h('div', { class: 'cmd-bar' }, checkBtn),
    checkOut);

  // Step 5: send it
  const step5 = stepRow('Step 5: send it',
    h('p', {}, 'Paste everything from MYSIREN-LOG v1 to END into the form below and tick the agreement box.'),
    h('p', { class: 'small muted', text: 'The output holds the phone model, Android version, network name and the emergency alerts. Android already hides the cell location in it. Submissions are anonymous unless you add an email. The raw paste stays in Tally and is deleted within 30 days. Only the extracted alert details are published, credited under Sources on the alert’s page as "Broadcast dump (adb)".' }));
  const rawForm = tallyEmbed(config.tally, config.tally.adb_form_id, 'Raw data submission form', alertId);

  const section2 = h('section', { id: 'raw' },
    pageHead('Submit broadcast data', 'Requires an Android and a computer. Provide the exact broadcast content.'),
    prefill(),
    h('p', {}, 'Android phones keep a log of every alert received since the last restart. With a computer and a USB cable you can copy it. It shows the exact channel and time, which helps confirm where and how an alert was sent.'),
    isMobileDevice()
      ? h('div', { class: 'submit-note', role: 'note' },
        h('strong', { text: 'You’ll need a computer for this. ' }),
        'These steps run adb from a Windows, macOS or Linux computer connected to your phone. Open this page on one, or send a screenshot instead. ',
        h('span', { class: 'muted', text: '(And yes, I know Shizuku exists. If you can pull the cell broadcast log straight from your phone with it, you have my full respect, power user. Paste it in the form below.)' }))
      : null,
    h('div', { class: 'step-list' },
    stepRow('Before you start', h('ul', { class: 'explain' },
      h('li', {}, h('strong', { text: 'Don’t restart your phone after the alert.' }), ' The log is cleared on restart.'),
      h('li', {}, 'Turn on Developer options: Settings → About phone → tap Build number (Xiaomi: OS version) 7 times.'),
      h('li', {}, rich('Turn on USB debugging under Settings → Developer options (Samsung and Pixel: Settings → System → Developer options). Turn it off again when you\'re done.')),
      h('li', {}, 'Connect the phone by USB, and tap Allow on the "Allow USB debugging?" prompt.'))),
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
