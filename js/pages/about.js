// About page (#/about): intro, FAQ, licence and footer. Text only, no external scripts.
import { h, setTitle, tierBadge, fmtDateTime } from '../util.js';
import { profileCard } from '../profile.js';

const GITHUB_REPO = 'https://github.com/MokuMoki/mysiren-info';
const GITHUB_ISSUES = GITHUB_REPO + '/issues';

// Tier names are never retyped here: each description is matched against the
// keys of site.config.json → tiers, so the official names (including the en dash
// in "Informational – All clear alert") always come from config.
const TIER_NOTES = [
  [/^National/, 'The highest level. Sent nationwide. On iPhone it cannot be turned off.'],
  [/^Severe/, 'A serious threat to life or property in a named area.'],
  [/All clear/, 'The danger from an earlier alert is over.'],
  [/^Test/, 'A system test. No action needed.'],
  [/^Exercise/, 'A drill or exercise. No action needed.'],
  [/^AMBER/, 'A child abduction alert.'],
];

const tierNote = (tier) => (TIER_NOTES.find(([re]) => re.test(tier)) || [null, ''])[1];

function link(href, text) {
  return h('a', { href, text });
}

function faqRow(question, ...answer) {
  return h('details', { class: 'faq' },
    h('summary', { text: question }),
    h('div', {}, ...answer));
}

function buildFaq(ctx) {
  const { config } = ctx;
  const tierRows = Object.keys(config.tiers).map((tier) =>
    h('div', { class: 'tier-row' }, tierBadge(tier, config), ' ', tierNote(tier)));

  return [
    faqRow('Is this an official government site?',
      'No. MySiren is run by MCMC with NADMA. This site only records what phones received.'),
    faqRow('How do you know where an alert was sent?',
      'The phone does not receive the target area. Areas come from the message wording, official statements and where the alert was received. When none of these name an area, the page says "Not stated".'),
    faqRow('How fast is it updated?',
      'By hand, usually within an hour. It is not a warning service, so rely on your phone\'s alert.'),
    faqRow('Why didn\'t my phone get the alert?',
      'Check the setup guide for your phone on the ', link('#/help', 'Help'), ' page.'),
    faqRow('What do the alert types mean?', ...tierRows),
    faqRow('Is the message text exact?',
      'Yes. It is copied as displayed, including odd characters such as "?". Rows marked unverified have not yet been checked character by character.'),
    faqRow('Can I send in an alert I received?',
      'Yes. Use the ', link('#/submit', 'Submit page'), ' with a screenshot and your rough location, or open a ',
      link(GITHUB_ISSUES, 'GitHub issue'), '.'),
    faqRow('Can I use the data?',
      'Yes. Use the ', link(config.data_url, 'JSON file'), ' and the licence: the alert log is CC BY 4.0 and the site code is MIT. ',
      'Alert texts are reproduced from official MySiren broadcasts, and their wording belongs to the issuing agency.'),
    faqRow('Does this site track me?',
      'No cookies or analytics. Phone detection on Help happens only in your browser. "I got this too" saves one flag in your browser\'s localStorage and adds one to a public counter (Abacus), with no personal data. The Submit forms (Tally) collect what you upload plus an optional email. Uploads and emails are deleted within 30 days.'),
  ];
}

export function render(root, ctx, params) {
  setTitle('About');

  const page = h('div', { class: 'wrap' },
    h('div', { class: 'narrow' },
      h('h1', { text: 'About' }),
      h('p', {},
        'MySiren Info is an unofficial log of every MySiren cell broadcast alert seen in Malaysia: when each one arrived, its exact words, its tier and where it reached. ',
        'It is run by one person from alerts received on real phones, and it is not affiliated with MCMC or NADMA. ',
        'The data is open: every alert is in ', link(ctx.config.data_url, 'alerts.json'),
        ' and the code and data are on ', link(GITHUB_REPO, 'GitHub'), '.'),
      h('div', { class: 'faq-list' }, buildFaq(ctx)),
      h('p', { class: 'muted small licence' }, 'Data CC BY 4.0 · Code MIT'),
      h('h2', { text: 'About me' }),
      h('p', { text: 'MySiren Info is built and run by one person in Malaysia.' }),
      profileCard(),
      h('hr'),
      h('div', { class: 'muted small about-footer' },
        'Contact: ', link('mailto:contact@mokumoki.dev', 'contact@mokumoki.dev'), ' or ', link(GITHUB_ISSUES, 'GitHub issues'),
        ' · ', link(GITHUB_REPO, 'GitHub'),
        ' · Last updated ', fmtDateTime(ctx.data.updated_at)),
    ));

  root.replaceChildren(page);
}
