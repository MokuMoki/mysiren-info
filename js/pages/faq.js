// FAQ page (#/faq): questions about this site, about MySiren itself, iPhone vs
// Android, other countries, and common problems. Accordion: one row open at a time,
// with an animated open and close. Wording: locales/<code>/faq.js, one row per id.
import { h, setTitle, pageHead, tierBadge } from '../util.js';
import { t, tn } from '../i18n.js';

const GITHUB_REPO = 'https://github.com/MokuMoki/mysiren-info';
const GITHUB_ISSUES = GITHUB_REPO + '/issues';

// Tier names are never retyped here: each description is matched against the
// keys of site.config.json → tiers, so the official names (including the en dash
// in "Informational – All clear alert") always come from config. Notes: faq.tier.<key>.
const TIER_NOTES = [
  [/^National/, 'national'],
  [/^Severe/, 'severe'],
  [/All clear/, 'all_clear'],
  [/^Test/, 'test'],
  [/^Exercise/, 'exercise'],
  [/^AMBER/, 'amber'],
];

const tierNote = (tier) => {
  const k = TIER_NOTES.find(([re]) => re.test(tier))?.[1];
  return k ? t('faq.tier.' + k) : '';
};

function link(href, text) {
  return h('a', { href, text });
}

// Research notes with every source are in docs/MYSIREN-FAQ.md (compiled 2 Dec 2026). Keep the two in sync.
// Source credits (the words inside the brackets) name the source in its own words and are not translated.
const src = (href, text) => [' (', link(href, text), ')'];

const SRC = {
  mtsfb: 'https://mtsfb.org.my/mysiren-early-warning-system-ews/',
  nstOct: 'https://www.nst.com.my/amp/news/nation/2026/10/1553260/disaster-alert-cell-broadcast-system-final-phase-live-testing-nov-19',
  starReq: 'https://www.thestar.com.my/news/nation/2026/11/19/update-phones-now-to-receive-emergency-alerts-public-urged',
  rtm: 'https://berita.rtm.gov.my/?p=728135',
  fahmi: 'https://www.thestar.com.my/news/nation/2026/11/19/early-warning-system-to-be-tested-on-nov-23--29-says-fahmi',
  bernama: 'https://bernama.com/en/news.php?id=2636688',
  nstNov19: 'https://www.nst.com.my/amp/news/nation/2026/11/1580873/mcmc-clarifies-nov-19-disaster-alert-system-test',
  fmt: 'https://www.freemalaysiatoday.com/category/nation/2025/08/24/faster-mobile-alert-system-for-disasters-in-the-works',
  sun: 'https://thesun.my/malaysia-news/budget-2026-govt-allocates-over-rm3-billion-for-disaster-preparedness-and-flood-mitigation-LC15068560',
  zahid: 'https://www.nst.com.my/amp/news/regional/2025/11/1323383/zahid-new-cell-broadcast-system-boost-early-flood-warning',
  govukHow: 'https://www.gov.uk/alerts/how-alerts-work',
  govukOpt: 'https://www.gov.uk/alerts/opting-out',
  spec: 'https://www.etsi.org/deliver/etsi_ts/123000_123099/123041/18.02.00_60/ts_123041v180200p.pdf',
  wikiCb: 'https://en.wikipedia.org/wiki/Cell_Broadcast',
  apple: 'https://support.apple.com/en-my/102516',
  aosp: 'https://source.android.com/docs/core/architecture/modular-system/cellbroadcast',
  thai: 'https://www.nationthailand.com/business/tech/40048664',
  thaiAis: 'https://www.nationthailand.com/pr-news/pr-news/40048944',
  thaiTest: 'https://thepattayanews.com/2026/01/16/thailand-to-conduct-first-nationwide-test-of-cell-broadcast-emergency-alert-system-on-january-20th/',
  ios16716: 'https://support.apple.com/127113',
  norway: 'https://www.emergencyalert.no/who-can-receive-emergency-alerts/',
  sgAlert: 'https://www.scdf.gov.sg/home/civil-defence-shelter/emergency-alert-%28sg-alert%29',
  hawaii: 'https://en.wikipedia.org/wiki/2018_Hawaii_false_missile_alert',
  ukTest: 'https://www.ispreview.co.uk/index.php/2023/04/three-uk-coughs-to-problems-with-emergency-alert-test.html',
};

// In-site links that answers use as <guide>…</guide> and so on.
const LINKS = {
  guide: (s) => link('#/guide', s),
  history: (s) => link('#/history', s),
  submit: (s) => link('#/submit', s),
};
/** Rich text for key, with the in-site links and any params (e.g. { src: src(...) }). */
const rich = (key, params) => tn(key, { ...LINKS, ...params });
const p = (key, params) => h('p', null, rich(key, params));
const ul = (...items) => h('ul', { class: 'about-list' }, items.map((i) => h('li', null, ...[].concat(i))));

/** One question: faq.<id>.q, then the answer's nodes. */
function faqRow(id, ...answer) {
  return h('details', { class: 'faq', dataset: { id } },
    h('summary', { text: t(`faq.${id}.q`) }),
    h('div', {}, ...answer));
}

function rows(ctx) {
  const { config } = ctx;
  const tierRows = Object.keys(config.tiers).map((tier) =>
    h('div', { class: 'tier-row' }, tierBadge(tier, config), ' ', tierNote(tier)));
  const both = (...lists) => lists.flat();

  return [
    // About this site
    faqRow('official', rich('faq.official.a1')),
    faqRow('where_sent', rich('faq.where_sent.a1')),
    faqRow('how_fast', rich('faq.how_fast.a1')),
    faqRow('why_not_mine', p('faq.why_not_mine.a1')),
    faqRow('types', ...tierRows),
    faqRow('exact', rich('faq.exact.a1')),
    faqRow('send_in', rich('faq.send_in.a1', { issue: (s) => link(GITHUB_ISSUES, s) })),
    faqRow('data', rich('faq.data.a1', { json: (s) => link(config.data_url, s) })),
    faqRow('track', rich('faq.track.a1')),

    // About MySiren itself: public FAQ and myth-busting.
    faqRow('what_is', p('faq.what_is.a1', { src: src(SRC.nstOct, 'NST, 11 Oct 2026') })),
    faqRow('app_needed', p('faq.app_needed.a1', { src: both(src(SRC.nstOct, 'NST'), src(SRC.starReq, 'The Star'), src(SRC.mtsfb, 'MTSFB')) })),
    faqRow('phones',
      p('faq.phones.a1', { src: src(SRC.rtm, 'RTM, 19 Nov 2026') }),
      p('faq.phones.a2', { src: src(SRC.mtsfb, 'MTSFB') }),
      p('faq.phones.a3', { src: src(SRC.fahmi, 'The Star') })),
    faqRow('used_for',
      p('faq.used_for.a1', { src: src(SRC.bernama, 'Bernama') }),
      p('faq.used_for.a2')),
    faqRow('replace_sms', p('faq.replace_sms.a1', { src: both(src(SRC.nstOct, 'NST'), src(SRC.bernama, 'Bernama')) })),
    faqRow('origin',
      p('faq.origin.a1', { src: src(SRC.fmt, 'FMT') }),
      p('faq.origin.a2', { src1: src(SRC.sun, 'The Sun'), src2: src(SRC.zahid, 'NST') }),
      p('faq.origin.a3')),
    faqRow('nov19',
      p('faq.nov19.a1', { src: src(SRC.nstNov19, 'NST') }),
      p('faq.nov19.a2')),
    faqRow('location', p('faq.location.a1', { src1: src(SRC.govukHow, 'gov.uk') })),
    faqRow('fake', p('faq.fake.a1', { src1: src(SRC.bernama, 'Bernama') })),
    faqRow('jammed', p('faq.jammed.a1', { src1: src(SRC.wikiCb, 'Wikipedia'), src2: src(SRC.fmt, 'FMT') })),
    faqRow('silent', p('faq.silent.a1', { src1: src(SRC.wikiCb, 'Wikipedia') })),
    faqRow('turn_off',
      p('faq.turn_off.a1', { src: src(SRC.spec, '3GPP TS 23.041') }),
      p('faq.turn_off.a2', { src: src(SRC.govukOpt, 'gov.uk') })),
    faqRow('odd_text', p('faq.odd_text.a1')),
    faqRow('header', p('faq.header.a1')),

    // iPhone versions
    faqRow('ios_272',
      p('faq.ios_272.a1'),
      p('faq.ios_272.a2', { src1: src(SRC.apple, 'Apple'), src2: src(SRC.aosp, 'Android') }),
      p('faq.ios_272.a3', { src: both(src(SRC.thai, 'The Nation'), src(SRC.thaiAis, 'AIS')) }),
      p('faq.ios_272.a4')),
    faqRow('older_iphones',
      p('faq.older_iphones.a1', { src1: src(SRC.ios16716, 'Apple'), src2: src(SRC.thaiTest, 'Pattaya News') }),
      p('faq.older_iphones.a2', { src1: src(SRC.norway, 'emergencyalert.no'), src2: src(SRC.sgAlert, 'SCDF') }),
      p('faq.older_iphones.a3')),

    // Other countries
    faqRow('other_countries',
      p('faq.other_countries.a1', { src: src(SRC.spec, '3GPP TS 23.041') }),
      ul(...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => t('faq.other_countries.li' + n)))),
    faqRow('went_wrong',
      p('faq.went_wrong.a1', { src: src(SRC.hawaii, 'Wikipedia') }),
      p('faq.went_wrong.a2', { src1: src(SRC.ukTest, 'ISPreview') })),

    // Common problems
    faqRow('others_got', p('faq.others_got.a1')),
    faqRow('airplane', p('faq.airplane.a1', { src1: src(SRC.mtsfb, 'MTSFB') })),
    faqRow('dual_sim', p('faq.dual_sim.a1')),
    faqRow('old_software', p('faq.old_software.a1', { src: src(SRC.fahmi, 'The Star') })),
    faqRow('test_alert', p('faq.test_alert.a1'), p('faq.test_alert.a2'), p('faq.test_alert.a3')),
    faqRow('read_aloud', p('faq.read_aloud.a1'), p('faq.read_aloud.a2')),

    // Setting up and using alerts
    faqRow('turn_on',
      p('faq.turn_on.a1', { src: src(SRC.mtsfb, 'MTSFB') }),
      p('faq.turn_on.a2')),
    faqRow('tourists', p('faq.tourists.a1', { src: src(SRC.mtsfb, 'MTSFB') })),
    faqRow('how_reach',
      ul(...[1, 2, 3, 4].map((n) => t('faq.how_reach.li' + n))),
      p('faq.how_reach.source', { link: link(SRC.mtsfb, 'MTSFB') })),
    faqRow('what_do',
      p('faq.what_do.a1', { src: src(SRC.nstOct, 'NST') }),
      p('faq.what_do.a2')),
    faqRow('real_or_test', p('faq.real_or_test.a1'), p('faq.real_or_test.a2')),
  ];
}

// One row open at a time, with height animation. Native <details> still works
// without JS; here the summary click is taken over so closing can animate too.
// Nested rows (a row inside an open row) don't close their parent.
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const DURATION = 220;

function animateRow(d, open) {
  const body = d.querySelector(':scope > div');
  d._anim?.cancel();
  if (reduceMotion() || !body.animate) { d.open = open; return; }
  if (open) d.open = true;
  const full = body.scrollHeight + 'px';
  body.style.overflow = 'hidden';
  const anim = body.animate(
    open ? [{ height: '0px', opacity: 0 }, { height: full, opacity: 1 }]
      : [{ height: full, opacity: 1 }, { height: '0px', opacity: 0 }],
    { duration: DURATION, easing: 'ease-in-out' });
  d._anim = anim;
  d.classList.toggle('closing', !open);
  // Finish on the animation end, or on a timer when the tab is in the background
  // and animations are paused, so the open/closed state always settles.
  let done = false;
  const finish = () => {
    if (done || d._anim !== anim) return;
    done = true;
    anim.cancel();
    if (!open) d.open = false;
    body.style.overflow = '';
    d.classList.remove('closing');
    d._anim = null;
  };
  anim.onfinish = finish;
  setTimeout(finish, DURATION + 60);
}

export function accordion(scope) {
  scope.addEventListener('click', (e) => {
    const summary = e.target.closest('details.faq > summary');
    if (!summary || !scope.contains(summary)) return;
    // Let clicks on links inside a summary through (there are none today).
    if (e.target.closest('a')) return;
    e.preventDefault();
    const d = summary.parentElement;
    const opening = !d.open || d.classList.contains('closing');
    scope.querySelectorAll('details.faq[open]').forEach((o) => {
      if (o !== d && !o.contains(d) && !d.contains(o) && !o.classList.contains('closing')) animateRow(o, false);
    });
    animateRow(d, opening);
  });
}

const group = (title, rowEls) => [h('h2', { text: title }), h('div', { class: 'faq-list' }, rowEls)];

// Six groups, ordered by what visitors most often come for. Rows are picked by id (faqRow above);
// titles are faq.group.<key>.
const GROUPS = [
  ['start', ['what_is', 'app_needed', 'phones', 'turn_on', 'tourists', 'ios_272', 'older_iphones', 'turn_off']],
  ['arrives', ['what_do', 'real_or_test', 'types', 'silent', 'read_aloud', 'header', 'odd_text']],
  ['missing', ['why_not_mine', 'others_got', 'test_alert', 'airplane', 'dual_sim', 'old_software']],
  ['myths', ['location', 'fake', 'nov19', 'jammed']],
  ['background', ['how_reach', 'origin', 'used_for', 'replace_sms', 'other_countries', 'went_wrong']],
  ['site', ['official', 'where_sent', 'how_fast', 'exact', 'send_in', 'data', 'track']],
];

export function render(root, ctx) {
  setTitle(t('faq.tab'));
  const all = rows(ctx);
  const byId = new Map(all.map((r) => [r.dataset.id, r]));
  const pick = (id) => {
    const row = byId.get(id);
    if (!row) throw new Error('FAQ row not found: ' + id);
    byId.delete(id);
    return row;
  };
  const page = h('div', { class: 'wrap faq-page' },
    pageHead(t('faq.title'), t('faq.sub')),
    ...GROUPS.flatMap(([key, ids]) => group(t('faq.group.' + key), ids.map(pick))));
  if (byId.size) console.warn('FAQ rows not placed in any group:', [...byId.keys()]);
  accordion(page);
  root.replaceChildren(page);
  // #/faq?q=<id> opens that question, scrolls to it and highlights it briefly.
  const want = ctx.query?.get('q');
  const target = want && /^\w+$/.test(want) ? page.querySelector(`details.faq[data-id="${want}"]`) : null;
  if (target) {
    target.open = true;
    requestAnimationFrame(() => {
      target.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      target.classList.add('faq-flash');
      setTimeout(() => target.classList.remove('faq-flash'), 2000);
    });
  }
}
