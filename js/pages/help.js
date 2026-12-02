// Help page (#/help): phone brand guess, brand picker, per-brand setup guide.
// No innerHTML, no storage, no external hosts. Detection runs in the browser only.
import { h, setTitle } from '../util.js';

export const BRANDS = [
  { key: 'iphone', label: 'iPhone' },
  { key: 'samsung', label: 'Samsung' },
  { key: 'pixel', label: 'Google Pixel' },
  { key: 'xiaomi', label: 'Xiaomi / Redmi / POCO' },
  { key: 'oppo', label: 'OPPO' },
  { key: 'realme', label: 'realme' },
  { key: 'vivo', label: 'vivo' },
  { key: 'honor', label: 'Honor' },
  { key: 'huawei', label: 'Huawei' },
  { key: 'other', label: 'Other Android' },
];

const LABEL = Object.fromEntries(BRANDS.map((b) => [b.key, b.label]));
const SHOT_BRANDS = new Set(['iphone', 'xiaomi', 'samsung']);

// Model prefix table, checked in order. Model strings come from
// navigator.userAgentData.getHighEntropyValues(['model']) or the old UA string.
const MODEL_RULES = [
  [/^(SM-|Samsung)/i, 'samsung'],
  [/^Pixel/i, 'pixel'],
  [/^(CPH|OPPO)/i, 'oppo'],
  [/^(RMX|realme)/i, 'realme'],
  [/^(vivo|V\d{4})/i, 'vivo'],
  [/^(Redmi|POCO|Xiaomi|Mi\s)/i, 'xiaomi'],
  [/^2[2-5]\d{2}[A-Z0-9]+$/i, 'xiaomi'],
  [/^(Honor|ANY-|NTH-|ELP-|BRQ-|LGE-|FNE-|ALI-|REA-|HEY-|WKG-)/i, 'honor'],
  [/^(Huawei|VOG-|LYA-|ELS-|NOH-|ANA-|BAL-|CLT-|JLN-|ALN-|DCO-|NCO-|MAR-|LNA-|ELE-|TAS-)/i, 'huawei'],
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
    const fromUa = brandFromModel(m ? m[1] : '');
    if (fromUa) return { brand: fromUa, source: 'your phone model', platform: 'android' };

    return { brand: null, source: 'android', platform: 'android' };
  }

  return { brand: null, source: 'desktop', platform: 'desktop' };
}

/** Minimum OS line, per brand (MCMC preliminary minimums). */
function minOsFor(key) {
  if (key === 'iphone') return 'iPhone 11 or newer, on iOS 27.2 or later';
  if (key === 'huawei') return 'Huawei EMUI 16 or later';
  return 'Android 12 or later';
}

/** Menu path for step 2. Only iPhone is checked against a real screen so far. */
function menuFor(key) {
  if (key === 'iphone') {
    return {
      path: 'Settings → Notifications → scroll to the bottom → Government Alerts',
      note: 'Toggles: AMBER, Emergency, Exercise and Test Alert.',
      verified: true,
    };
  }
  if (key === 'samsung') return { path: 'Settings → Safety and emergency → Wireless emergency alerts', verified: false };
  if (key === 'pixel') return { path: 'Settings → Safety & emergency → Wireless emergency alerts', verified: false };
  return {
    path: 'Varies by OS version. Search Settings for "emergency alerts".',
    verified: false,
  };
}

function placeholder() {
  return h('div', { class: 'shot-placeholder', text: 'Screenshot coming soon' });
}

export function render(root, ctx, params) { // eslint-disable-line no-unused-vars
  ensureCss();
  setTitle('Help');

  let alive = true;
  let overlay = null;
  const queryBrand = validKey(ctx?.query?.get?.('brand'));
  let current = queryBrand;
  let chosen = !!queryBrand; // true once the visitor picks a brand, so a late detection won't override it
  let detected = { brand: null, source: 'pending', platform: 'desktop' };

  const detectLine = h('p', { class: 'detect', 'aria-live': 'polite', text: 'Checking your phone…' });
  const picker = h('div', { class: 'picker', role: 'group', 'aria-labelledby': 'help-picker-title' });
  const guideBox = h('div', { class: 'guide-box' });

  const page = h('div', { class: 'help-page' },
    h('h1', { text: 'Set up cell broadcast alerts' }),
    h('p', { class: 'help-lead muted', text: 'Alerts only reach a phone with the right setting turned on. Pick your phone brand to see its guide. Detection is a guess that runs in your browser only, and nothing you see here is stored or sent.' }),
    detectLine,
    h('h2', { id: 'help-picker-title', text: 'Your phone brand' }),
    picker,
    guideBox,
  );
  root.replaceChildren(h('div', { class: 'wrap' }, page));

  // Detection runs in the background. The page is usable before it finishes.
  renderPicker();
  renderGuide();
  detectBrand().then((d) => {
    if (!alive) return;
    detected = d;
    renderDetect();
    if (!chosen && d.brand) {
      current = d.brand;
      renderPicker();
      renderGuide();
    }
  }).catch(() => { if (alive) renderDetect(); });

  function renderDetect() {
    detectLine.replaceChildren();
    if (detected.brand) {
      detectLine.append(
        "Looks like you're on a ",
        h('strong', { text: LABEL[detected.brand] }),
        ' phone. Not right? ',
        h('button', { type: 'button', class: 'btn btn-sm', text: 'Change', on: { click: focusPicker } }),
      );
    } else if (detected.platform === 'android') {
      detectLine.append('Android phone. Pick your brand below.');
    } else if (detected.platform === 'desktop') {
      detectLine.append('Open this page on your phone to get a guess. You can still pick your brand below.');
    } else {
      detectLine.append('Pick your brand below.');
    }
  }

  function focusPicker() {
    try { picker.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch { /* old browser */ }
    const target = picker.querySelector('[aria-pressed="true"]') || picker.querySelector('button');
    if (target) target.focus({ preventScroll: true });
  }

  function setBrand(key) {
    current = key;
    chosen = true;
    // replaceState does not fire hashchange, so the router won't re-render the page.
    try { history.replaceState(null, '', '#/help?brand=' + encodeURIComponent(key)); } catch { /* ignore */ }
    renderPicker();
    renderGuide();
  }

  function renderPicker() {
    picker.replaceChildren(...BRANDS.map((b) => h('button', {
      type: 'button',
      class: 'chip',
      'aria-pressed': b.key === current ? 'true' : 'false',
      text: b.label,
      on: { click: () => setBrand(b.key) },
    })));
  }

  function renderGuide() {
    if (!current) {
      guideBox.replaceChildren(h('p', { class: 'muted', text: 'Pick your phone brand above to see its setup guide.' }));
      return;
    }
    guideBox.replaceChildren(
      h('h2', { text: `Setup guide: ${LABEL[current]}` }),
      h('p', { class: 'muted small', text: `Minimum software, per MCMC's preliminary guidance: ${minOsFor(current)}.` }),
      ...steps(current),
      h('h2', { text: 'Common problems' }),
      ...trouble(current),
    );
  }

  function steps(key) {
    const menu = menuFor(key);
    const android = key !== 'iphone';

    const s1 = [
      h('p', { text: `Install the latest software update for your phone, then restart it. Minimum: ${minOsFor(key)}.` }),
    ];
    const s2 = [
      h('p', null, 'Open ', h('span', { class: 'path', text: menu.path }), '.'),
    ];
    if (menu.note) s2.push(h('p', { class: 'small muted', text: menu.note }));
    if (!menu.verified) s2.push(h('p', { class: 'unverified', text: 'Not yet checked on a device' }));

    const s3 = [
      h('p', { text: 'Turn on Emergency alerts. Turn on Test and Exercise alerts too if you want to see drills.' }),
    ];

    const s4 = [
      h('p', null,
        'Look for the latest test on ',
        h('a', { href: '#/history?tier=Test+Alert', text: 'History' }),
        ', then check that your phone received it.'),
    ];
    if (android) {
      s4.push(h('p', { class: 'small muted', text: 'Many Android phones also keep a list of received alerts in the same emergency alert settings. Check there too.' }));
    }

    const titles = [
      'Check your software is up to date',
      'Open the alert settings',
      'Turn on the alert types',
      'Confirm it worked',
    ];
    const bodies = [s1, s2, s3, s4];
    return bodies.map((body, i) => h('section', { class: 'step' },
      h('div', { class: 'step-text' },
        h('h3', { text: `${i + 1}. ${titles[i]}` }),
        ...body,
      ),
      h('div', { class: 'step-shot' }, shotBox(current, i + 1, `Screenshot for step ${i + 1}, ${LABEL[key]}`)),
    ));
  }

  function trouble(key) {
    const items = [
      ['No alert while others got one', 'The alert may be aimed at certain areas, or your phone may be on a different cell. Check History to see which states it reached.'],
      ['Airplane mode, or no Malaysian SIM signal', "Wi-Fi alone doesn't receive cell broadcast. Turn off Airplane mode and make sure a Malaysian network shows."],
      ['Dual SIM', 'Some Android phones only listen for alerts on the primary SIM. Check which SIM is set as primary in your phone settings.'],
      ['The OS is too old', 'Update to the latest software, then restart the phone.'],
      ['Test alerts are off', 'Some phones keep test alerts off by default. Turn on Test Alert and Exercise in the alert settings to receive them.'],
    ];
    const list = items.map(([q, a]) => h('details', { class: 'faq' },
      h('summary', { text: q }),
      h('div', { class: 'muted', text: a }),
    ));
    if (key !== 'iphone') {
      list.push(h('details', { class: 'faq' },
        h('summary', { text: 'My phone reads alerts aloud' }),
        h('div', { class: 'muted' },
          h('p', { text: 'On some Android phones the alert is also read aloud. If your phone shows the option, turn it off at Settings → Safety & emergency → Wireless emergency alerts → Speak alert message.' }),
          h('p', { text: "If that setting is missing, the phone maker has hidden it. This is the phone maker's behaviour, not MySiren's, so MySiren can't change it." }),
        ),
      ));
    }
    return list;
  }

  // Screenshots: iPhone, Xiaomi and Samsung try the image; a missing or failed image shows a placeholder.
  function shotBox(key, n, alt) {
    const box = h('div', { class: 'shot-box' });
    if (!SHOT_BRANDS.has(key)) {
      box.append(placeholder());
      return box;
    }
    const src = `assets/help/${key}/step-${n}.webp`;
    const img = h('img', { src, alt, width: 280, loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', () => {
      box.replaceChildren(placeholder());
      box.classList.add('shot-missing');
    });
    img.addEventListener('click', () => openLightbox(src, alt));
    box.append(img);
    return box;
  }

  function openLightbox(src, alt) {
    closeLightbox();
    const closeBtn = h('button', { type: 'button', class: 'lightbox-close', text: 'Close', on: { click: (e) => { e.stopPropagation(); closeLightbox(); } } });
    overlay = h('div', { class: 'lightbox', role: 'dialog', 'aria-modal': 'true', 'aria-label': alt, on: { click: closeLightbox } },
      h('img', { src, alt }),
      closeBtn,
    );
    document.body.append(overlay);
    document.addEventListener('keydown', onKey);
    closeBtn.focus();
  }

  function closeLightbox() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    document.removeEventListener('keydown', onKey);
  }

  function onKey(e) {
    if (e.key === 'Escape') closeLightbox();
  }

  return () => {
    alive = false;
    closeLightbox();
  };
}

function validKey(k) {
  return BRANDS.some((b) => b.key === k) ? k : null;
}

/** Adds the page stylesheet once, relative to this module, so index.html needs no change. */
function ensureCss() {
  if (document.querySelector('link[data-help-css]')) return;
  const href = new URL('../../css/help.css', import.meta.url).href;
  document.head.append(h('link', { rel: 'stylesheet', href, 'data-help-css': true }));
}
