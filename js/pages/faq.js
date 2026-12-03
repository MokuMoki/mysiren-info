// FAQ page (#/faq): questions about this site, about MySiren itself, iPhone vs
// Android, other countries, and common problems. Accordion: one row open at a time,
// with an animated open and close.
import { h, setTitle, pageHead, tierBadge } from '../util.js';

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
      p('The most common reasons: the phone is older than the minimums, it has not been updated, emergency alerts are turned off, there was no mobile signal, or you were outside the area the alert was sent to. The questions below cover each one, and the ', link('#/guide', 'Guide'), ' shows the settings for your phone.')),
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
      'No. There are no cookies, analytics, trackers or ads. Privacy, below, has the details.'),
  ];
}

// "About MySiren itself": public FAQ and myth-busting. Research notes with every
// source are in docs/MYSIREN-FAQ.md (compiled 2 Dec 2026). Keep the two in sync.
const p = (...kids) => h('p', null, ...kids);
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

function aboutMySiren() {
  return [
    faqRow('What is MySiren?',
      p('Malaysia\'s emergency alert system for mobile phones. It uses cell broadcast: phone masts in an area send one message to every compatible phone connected to them. MCMC built it with NADMA, technical agencies and the mobile networks. News reports and officials often call it the Early Warning System (EWS) or Cell Broadcast System; the alerts themselves say "MySiren".', ...src(SRC.nstOct, 'NST, 11 Oct 2026'))),
    faqRow('Do I need an app, registration, internet or credit?',
      p('No. There is no app, sign-up or subscription, and it does not use your phone number, SMS or mobile data. You need a compatible phone and at least one working mobile network where you are. If every network in your area is down, the alert cannot arrive. Receiving alerts is free.', ...src(SRC.nstOct, 'NST'), ...src(SRC.starReq, 'The Star'), ...src(SRC.mtsfb, 'MTSFB'))),
    faqRow('Which phones can receive it?',
      p('MCMC\'s preliminary minimums, "subject to final technical verification": iPhone 11 or newer on iOS 27.2 or later, Android 12 or later, and Huawei EMUI 16 or later. Install the latest update, restart, and check that emergency alerts are on.', ...src(SRC.rtm, 'RTM, 19 Nov 2026')),
      p('Your phone must also be connected to a 4G or 5G network. Phones on 2G or 3G only will not receive MySiren.', ...src(SRC.mtsfb, 'MTSFB')),
      p('The Communications Minister said older phones will keep getting flood warnings by SMS.', ...src(SRC.fahmi, 'The Star'))),
    faqRow('What is it used for, and who sends alerts?',
      p('Mainly floods and other disasters, sent by NADMA for a specific area. The minister said the police and the National Security Council may also use it, for example for missing children.', ...src(SRC.bernama, 'Bernama')),
      p('It has already been used for a real event: the east Sabah power outage, with a Severe alert on 26 Nov 2026 and an all clear on 1 Dec 2026. See ', link('#/history', 'History'), '.')),
    faqRow('Does it replace river sirens and SMS warnings?',
      p('Not yet. It is meant to complement the SMS warnings and replace them over time. The JPS/DID river sirens are a separate system and stay.', ...src(SRC.nstOct, 'NST'), ...src(SRC.bernama, 'Bernama'))),
    faqRow('How did MySiren come about? Did Budget 2025 pay for it?',
      p('The minister first said phone alerts were being explored in October 2024, a week before Budget 2025 was tabled. We found no Budget 2025 line for it. In August 2025 the deputy minister said MCMC was building it and that funding was proposed for Budget 2026.', ...src(SRC.fmt, 'FMT')),
      p('Budget 2026 (10 Oct 2025) gave MCMC RM210 million to develop an "Early Warning System". It does not say outright that this is the cell broadcast system.', ...src(SRC.sun, 'The Sun'), ' In November 2025 the Deputy Prime Minister told Parliament that NADMA and MCMC were building a cell broadcast flood warning system to replace SMS.', ...src(SRC.zahid, 'NST')),
      p('A claim that MySiren is an "RM235 million project funded by telcos" has circulated, but we could not find any source for it.')),
    faqRow('Was there a public test in four states on 19 Nov?',
      p('No. That was a viral rumour. MCMC said 19 Nov was an internal technical test at its office and would not trigger public alerts.', ...src(SRC.nstNov19, 'NST')),
      p('The real public tests came later: a technical test on 28 Nov and the nationwide test on 29 Nov at about 10.10 am. Both are in ', link('#/history', 'History'), '.')),
    faqRow('Does it track my location or read my phone?',
      p('No. Cell broadcast is one way: masts send the same message to every phone in range, and phones send nothing back. The sender does not know who got it or where they are. The UK government says of the same technology: "Data about you, your device or location will not be collected or shared."', ...src(SRC.govukHow, 'gov.uk'), ' MCMC has not published its own privacy statement.')),
    faqRow('Are WhatsApp, SMS or app messages calling themselves MySiren real?',
      p('No. MySiren arrives as an alert from your phone\'s system, not on WhatsApp. The minister said flood warnings circulating on WhatsApp are not part of it.', ...src(SRC.bernama, 'Bernama'), ' There is no MySiren app. Do not click links in messages that claim to be MySiren.')),
    faqRow('Won\'t the network be jammed in a disaster?',
      p('Much less than SMS. SMS warnings go out one by one in a queue, while cell broadcast sends one message per mast, so heavy traffic does not slow it down.', ...src(SRC.wikiCb, 'Wikipedia'), ' This is why MCMC moved away from SMS.', ...src(SRC.fmt, 'FMT'), ' It still needs at least one working mast nearby.')),
    faqRow('Why did it sound loudly when my phone was on silent?',
      p('That is by design. Emergency alerts play their own tone even when the phone is on silent.', ...src(SRC.wikiCb, 'Wikipedia'), ' Your phone is not broken.')),
    faqRow('Can I turn MySiren off?',
      p('Malaysia has not published opt-out rules. The 29 Nov nationwide test was sent as a National Alert on message ID 4370, which the international standard defines as the top level that users cannot switch off.', ...src(SRC.spec, '3GPP TS 23.041')),
      p('Lower levels, such as Severe and test alerts, can usually be turned off in phone settings, as in the UK. Like the UK government, we recommend leaving them on.', ...src(SRC.govukOpt, 'gov.uk'))),
    faqRow('Why does the text have "?" or a long line of underscores?',
      p('It is not a hack. The underscore line is a divider the sender typed between the Malay and English parts. A "?" most likely stands for a character, such as an emoji or a special dash, that the broadcast\'s text format could not carry, so the phone shows a placeholder. This is our explanation; MCMC has not commented. MySiren Info keeps the text exactly as received.')),
    faqRow('Why was the header in Malay, or different from the tier name?',
      p('The header is drawn by your phone, in your phone\'s language; the sender does not write it. The same all clear showed as "Informational – All clear alert" on an English phone and "Informasi - Amaran Tamat" on a Malay one. MySiren Info always lists the official English tier name.')),
  ];
}

function iphoneVersion() {
  return [
    faqRow('Why does an iPhone need iOS 27.2 when Android works from Android 12?',
      p('Neither Apple nor MCMC has said why. The most likely explanation is that Apple has to switch on emergency alerts for each country and its mobile networks, and delivers that with an iOS or carrier settings update. Android\'s alert component can be updated on its own and set up for each country.'),
      p('What is official: Apple says only that alerts work "when using a SIM card or eSIM from a supported network provider". It publishes no list of countries or minimum versions, and its iOS 27.2 notes do not mention Malaysia.', ...src(SRC.apple, 'Apple'), ' On Android, since Android 11 the alert receiver is a separate module that "can receive updates to functionality outside of the normal Android release cycle".', ...src(SRC.aosp, 'Android')),
      p('Thailand is the closest example. In 2025 Thai iPhones got alerts only after an Apple update for Thai SIMs, and only on iOS 18. iPhone X and older, which cannot run iOS 18, were left out.', ...src(SRC.thai, 'The Nation'), ...src(SRC.thaiAis, 'AIS')),
      p('Our reading, not confirmed by any source: iOS 27.2 is probably the first version Apple tested with Malaysia\'s networks. "iPhone 11 or newer" probably just means the models that can run iOS 27. Android 12 rather than 11 looks like a testing choice, not a technical limit.')),
    faqRow('Will older iPhones get MySiren later through an update?',
      p('Probably not. In Thailand, iPhones that cannot run iOS 18 (iPhone X and older) never got alerts. Apple still sends them security updates (iOS 16.7.x for iPhone 8 and X), but none mention alerts.', ...src(SRC.ios16716, 'Apple'), ' Thailand’s first nationwide test in January 2026 still said only iOS 18 or later would receive it.', ...src(SRC.thaiTest, 'Pattaya News'), ' Older iPhones there still rely on SMS warnings.'),
      p('Older iOS versions can receive alerts: Norway supports the iPhone 8 on iOS 16.2.', ...src(SRC.norway, 'emergencyalert.no'), ' The limit comes from when Apple turns a country on. Each new country gets the iOS version that is current at launch: Thailand iOS 18 in 2025, Singapore iOS 26.4 in 2026.', ...src(SRC.sgAlert, 'SCDF')),
      p('So an iPhone that cannot run iOS 27 will most likely never receive MySiren, and will keep getting flood warnings by SMS. This is our reading of the record, not an official statement.')),
  ];
}

function otherCountries() {
  return [
    faqRow('Do other countries have this?',
      p('Yes. Cell broadcast follows one international standard, so the same phones work worldwide.', ...src(SRC.spec, '3GPP TS 23.041')),
      ul(
        'United States: Wireless Emergency Alerts since 2012. National alerts cannot be turned off.',
        'Netherlands: NL-Alert since 2012. A 2020 test reached about 90% of people aged 12 and over.',
        'European Union: EU-Alert, required by EU law (EECC Article 110). The top level usually cannot be turned off.',
        'United Kingdom: Emergency Alerts. The 23 April 2023 national test missed some users on one network.',
        'Japan: earthquake early warnings by cell broadcast since 2007, which shaped the international standard.',
        'Taiwan, South Korea, the Philippines (since 2017, required by law) and Thailand (since 2025).',
        'Singapore: SG Alert since 10 May 2026. It plays even on silent.',
        'India: a cell broadcast system since 2 May 2026. Australia: AusAlert, replacing SMS alerts, since 1 October 2026.',
      )),
    faqRow('What went wrong elsewhere, and what was learned?',
      p('On 13 January 2018, during a drill, Hawaii sent a false missile alert. Correction posts appeared on social media after about 12 minutes, but the official cancellation alert took 38 minutes. Two-person approval and clearer drill wording have been urged since.', ...src(SRC.hawaii, 'Wikipedia')),
      p('The UK\'s first national test in 2023 missed some customers on one network.', ...src(SRC.ukTest, 'ISPreview'), ' First tests rarely reach everyone, so if you missed one, check your settings on the ', link('#/guide', 'Guide'), ' page.')),
  ];
}

// Moved from the Guide page; to be reworked.
function commonProblems() {
  return [
    faqRow('Why did others get an alert when I didn\'t?', p('The alert may have been sent only to certain areas, or your phone may have been connected to a mast outside the area. Check ', link('#/history', 'History'), ' to see which states it reached.')),
    faqRow('When will I not receive alerts? Do they work in Airplane mode or on Wi-Fi only?', p('You will not receive alerts while your phone is switched off, in Airplane (flight) mode, or outside mobile network coverage.', ...src(SRC.mtsfb, 'MTSFB'), ' Wi-Fi alone does not receive them, because alerts come from mobile network masts. Turn off Airplane mode and make sure a 4G or 5G network shows.')),
    faqRow('Does it work on a dual SIM phone?', p('Usually yes, but some Android phones only listen for alerts on the primary SIM. Check which SIM is set as primary in your phone settings.')),
    faqRow('What if my phone\'s software is too old?', p('Update to the latest software, then restart the phone. If your phone cannot reach the minimum version, it will keep getting flood warnings by SMS instead.', ...src(SRC.fahmi, 'The Star'))),
    faqRow('Why didn\'t I get the test alert? Should I turn test alerts on?',
      p('Many phones keep Test Alert and Exercise switched off by default, so test messages such as the 26 and 28 Nov technical tests may not show.'),
      p('Turning them on is optional, and you do not need to. Test alerts are not real warnings, can arrive at any time, and need no action. Leaving them off does not block real alerts: those use separate settings. The 29 Nov nationwide test was sent as a National Alert, so it reached phones even with test alerts off.'),
      p('Turn test alerts on only if you want to help check the system, for example to send a screenshot to the ', link('#/submit', 'Submit'), ' page.')),
    faqRow('Why does my phone read alerts aloud, and can I stop it?',
      h('p', { text: 'On some Android phones the alert is also read aloud. If your phone shows the option, turn it off at Settings → Safety & emergency → Wireless emergency alerts → Speak alert message.' }),
      h('p', { text: "If that setting is missing, the phone maker has hidden it. This is the phone maker's behaviour, not MySiren's, so MySiren can't change it." })),
  ];
}


const ul = (...items) => h('ul', { class: 'about-list' }, items.map((i) => h('li', null, ...[].concat(i))));

function newRows() {
  return [
    faqRow('How do I turn on emergency alerts?',
      p('iPhone: Settings → Notifications, scroll to the bottom to Government Alerts, and turn the alerts on. Android: Settings → Safety & emergency → Wireless emergency alerts, and turn on Allow alerts.', ...src(SRC.mtsfb, 'MTSFB')),
      p('Menus differ between phone makers. The ', link('#/guide', 'Guide'), ' shows the steps for your phone. Also update your phone’s software so it works with MySiren.')),
    faqRow('Can tourists, roaming visitors and MVNO users get alerts?',
      p('Yes. Visitors roaming on a Malaysian network, and subscribers of mobile virtual network operators (MVNOs, smaller brands that use a bigger operator’s network), can also receive alerts.', ...src(SRC.mtsfb, 'MTSFB'))),
    faqRow('How does an alert reach my phone?',
      ul('Authorities identify an emergency or potential threat.',
        'A warning message is prepared for the affected area.',
        'MySiren broadcasts it through the mobile networks to every compatible phone in that area at the same time.',
        'People receive it on their phones, with sound and vibration, and can take safety action.'),
      p('Source: ', link(SRC.mtsfb, 'MTSFB'), '.')),
    faqRow('What should I do when I get an alert?',
      p('Read the whole message and follow its instructions, for example to move to higher ground or to an evacuation centre. Officials stress that early warnings exist to give you time to act.', ...src(SRC.nstOct, 'NST')),
      p('Then check official sources such as NADMA, the police, and the fire and rescue department for updates. If the message says it is a test or that no action is needed, you can dismiss it.')),
    faqRow('How can I tell a real alert from a test?',
      p('Tests say so in the text. The 29 Nov nationwide test began "MySiren UJIAN" ("MySiren TEST" in the English part) and said no action was needed. The 26 and 28 Nov technical tests came under the Test Alert type.'),
      p('Real alerts name a place and tell you what to do, like the Severe alert about the east Sabah power outage on 26 Nov. Every alert received so far, test or real, is listed in ', link('#/history', 'History'), '.')),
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

const group = (title, rows) => [h('h2', { text: title }), h('div', { class: 'faq-list' }, rows)];

// Six groups, ordered by what visitors most often come for. Rows are built
// above and picked by their question text, so wording lives in one place.
const GROUPS = [
  ['Getting started', ['What is MySiren?', 'Do I need an app', 'Which phones can receive it?', 'How do I turn on emergency alerts?', 'Can tourists, roaming visitors', 'Why does an iPhone need iOS 27.2', 'Will older iPhones get MySiren later', 'Can I turn MySiren off?']],
  ['When an alert arrives', ['What should I do when I get an alert?', 'How can I tell a real alert from a test?', 'What do the alert types mean?', 'Why did it sound loudly', 'Why does my phone read alerts aloud', 'Why was the header in Malay', 'Why does the text have']],
  ['Not getting alerts', ['Why didn\'t my phone get the alert?', 'Why did others get an alert', 'Why didn\'t I get the test alert?', 'When will I not receive alerts?', 'Does it work on a dual SIM', 'What if my phone\'s software']],
  ['Myths and rumours', ['Does it track my location', 'Are WhatsApp, SMS or app messages', 'Was there a public test in four states', 'Won\'t the network be jammed']],
  ['Background and the world', ['How does an alert reach my phone?', 'How did MySiren come about?', 'What is it used for', 'Does it replace river sirens', 'Do other countries have this?', 'What went wrong elsewhere']],
  ['About this site', ['Is this an official government site?', 'How do you know where an alert was sent?', 'How fast is it updated?', 'Is the message text exact?', 'Can I send in an alert I received?', 'Can I use the data?', 'Does this site track me?']],
];

export function render(root, ctx) {
  setTitle('FAQ');
  const all = [...aboutMySiren(), ...iphoneVersion(), ...otherCountries(), ...commonProblems(), ...newRows(), ...buildFaq(ctx)];
  const used = new Set();
  const pick = (start) => {
    const row = all.find((r) => r.querySelector('summary').textContent.startsWith(start));
    if (!row) throw new Error('FAQ row not found: ' + start);
    used.add(row);
    return row;
  };
  const page = h('div', { class: 'wrap faq-page' },
    pageHead('Frequently asked questions', 'About MySiren, how it works on your phone, and this site.'),
    ...GROUPS.flatMap(([title, starts]) => group(title, starts.map(pick))));
  if (used.size !== all.length) console.warn('FAQ rows not placed in any group:', all.filter((r) => !used.has(r)).map((r) => r.querySelector('summary').textContent));
  accordion(page);
  root.replaceChildren(page);
}
