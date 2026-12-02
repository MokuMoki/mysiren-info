// Guide page (#/guide, old #/help redirects here): phone brand guess, brand picker, per-brand setup guide.
// No innerHTML, no storage, no external hosts. Detection runs in the browser only.
import { h, setTitle, pageHead } from '../util.js';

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
// Brands with an interactive step-through phone (js/guide-mockup.js). Xiaomi and Samsung to follow.
const MOCKUP_BRANDS = new Set(['iphone', 'xiaomi']);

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
  setTitle('Guide');

  let alive = true;
  let overlay = null;
  const queryBrand = validKey(ctx?.query?.get?.('brand'));
  let current = queryBrand;
  let chosen = !!queryBrand; // true once the visitor picks a brand, so a late detection won't override it
  let detected = { brand: null, source: 'pending', platform: 'desktop' };

  const detectLine = h('p', { class: 'detect', 'aria-live': 'polite', text: 'Checking your phone…' });
  // The phone questions use the same look as the walkthrough questions (css/guide-mockup.css).
  const pickPanel = h('div', { class: 'gm-panel' });
  const picker = h('div', { class: 'gm gm--question gm-pick' }, pickPanel);
  const guideBox = h('div', { class: 'guide-box' });
  // Two levels: Apple or Android, then the Android maker.
  let family = current ? (current === 'iphone' ? 'apple' : 'android') : null;

  const page = h('div', { class: 'help-page' },
    pageHead('Set up emergency alerts', 'How to turn on MySiren alerts on your phone, by brand.'),
    detectLine,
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
    detectLine.hidden = false;
    if (detected.brand) {
      detectLine.append(
        "Looks like you're on a ",
        h('strong', { text: LABEL[detected.brand] }),
        ' phone. Not right? ',
        h('button', { type: 'button', class: 'btn btn-sm', text: 'Change', on: { click: restart } }),
      );
    } else {
      detectLine.hidden = true;
    }
  }

  /** Back to the first question: Apple or Android. */
  function restart() {
    current = null; family = null; chosen = true;
    try { history.replaceState(null, '', '#/guide'); } catch { /* ignore */ }
    renderPicker();
    renderGuide();
    try { picker.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch { /* old browser */ }
  }

  function setBrand(key) {
    current = key;
    chosen = true;
    // replaceState does not fire hashchange, so the router won't re-render the page.
    try { history.replaceState(null, '', '#/guide?brand=' + encodeURIComponent(key)); } catch { /* ignore */ }
    renderPicker();
    renderGuide();
  }

  function renderPicker() {
    picker.hidden = !!current;
    if (current) return;
    const option = (label, onClick) => h('button', { type: 'button', class: 'gm-option', text: label, on: { click: onClick } });
    if (family === 'android') {
      pickPanel.replaceChildren(
        h('h3', { class: 'gm-q', text: 'Specifically, which manufacturer?' }),
        h('div', { class: 'gm-options' }, BRANDS.filter((b) => b.key !== 'iphone').map((b) => option(b.label, () => setBrand(b.key)))),
        h('button', { class: 'gm-restart', type: 'button', on: { click: restart } }, '↺ Start over'));
    } else {
      pickPanel.replaceChildren(
        h('h3', { class: 'gm-q', text: 'Which phone do you have?' }),
        h('div', { class: 'gm-options' },
          option('Apple (iPhone)', () => { family = 'apple'; setBrand('iphone'); }),
          option('Android', () => { family = 'android'; renderPicker(); })));
    }
  }

  function renderGuide() {
    if (!current) {
      guideBox.replaceChildren();
      return;
    }
    if (MOCKUP_BRANDS.has(current)) {
      guideBox.replaceChildren(...steps(current));
      return;
    }
    guideBox.replaceChildren(
      h('h2', { text: `Setup guide: ${LABEL[current]}` }),
      h('button', { class: 'gm-restart gm-restart--top', type: 'button', on: { click: restart } }, `Not ${LABEL[current]}?`),
      ...steps(current),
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

    // Brands with an interactive mockup: steps 2 and 3 become one step-through phone.
    if (MOCKUP_BRANDS.has(key)) {
      const holder = h('div', { class: 'gm-holder' });
      import('../guide-mockup.js').then((m) => {
        const el = m.phoneWalkthrough(key, { restart, label: LABEL[key] });
        if (el) holder.replaceChildren(el);
      }).catch(() => holder.replaceChildren(placeholder()));
      return [h('section', { class: 'step step--mockup' }, holder)];
    }

    const bodies = [s1, s2, s3, s4];
    return bodies.map((body, i) => h('section', { class: 'step' },
      h('div', { class: 'step-text' },
        h('h3', { text: `${i + 1}. ${titles[i]}` }),
        ...body,
      ),
      h('div', { class: 'step-shot' }, shotBox(current, i + 1, `Screenshot for step ${i + 1}, ${LABEL[key]}`)),
    ));
  }

  function stepSection(n, title, body, shot) {
    return h('section', { class: 'step' },
      h('div', { class: 'step-text' }, h('h3', { text: `${n}. ${title}` }), ...body),
      h('div', { class: 'step-shot' }, shot));
  }

  // Screenshots: iPhone, Xiaomi and Samsung try the image; a missing or failed image shows a placeholder.
  function shotBox(key, n, alt) {
    const box = h('div', { class: 'shot-box' });
    if (!SHOT_BRANDS.has(key)) {
      box.append(placeholder());
      return box;
    }
    const src = `assets/guide/${key}/step-${n}.webp`;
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
  if (document.querySelector('link[data-guide-css]')) return;
  const href = new URL('../../css/guide.css', import.meta.url).href;
  document.head.append(h('link', { rel: 'stylesheet', href, 'data-guide-css': true }));
  // Question styles, shared with the walkthrough (which checks the same attribute).
  if (!document.querySelector('link[data-gm-css]')) {
    document.head.append(h('link', { rel: 'stylesheet', href: new URL('../../css/guide-mockup.css', import.meta.url).href, 'data-gm-css': true }));
  }
}
