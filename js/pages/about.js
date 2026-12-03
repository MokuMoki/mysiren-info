// About page (#/about): About me, Factuality, Privacy, Disclaimers, AI declaration, Attributions.
// Text only, no external scripts. The FAQ has its own page (js/pages/faq.js).
import { h, setTitle, pageHead } from '../util.js';
import { profileCard } from '../profile.js';

const GITHUB_REPO = 'https://github.com/MokuMoki/mysiren-info';

function link(href, text) {
  return h('a', { href, text });
}

const ul = (...items) => h('ul', { class: 'about-list' }, items.map((i) => h('li', null, ...[].concat(i))));
const section = (title, ...body) => h('section', { class: 'about-sec' }, h('h2', { text: title }), ...body);

function factuality() {
  return section('Factuality',
    h('p', { text: 'I have tried my best to make sure every alert on this site is factual, and that it is always clear where each detail comes from and how far it can be trusted. This is how:' }),
    ul(
      'Every alert is backed by evidence: at least one screenshot or a broadcast dump (adb) from a real phone. An alert without evidence is not published.',
      'Alert text is copied exactly as the phone showed it, including odd characters such as "?", underscores and spacing. It is never corrected, translated or tidied up.',
      'Each alert shows how it was checked: Verified · Broadcast dump, Verified · Device check, Unverified · Multiple screenshots or Unverified · Single screenshot.',
      'Tiers use only the official English names. Headers in other languages are shown as the phone displayed them, but never used as the tier.',
      'Phones do not receive the target area. Areas come from the message wording, official statements or where the alert was received, and each says which. Areas that are only a guess are drawn with a dashed outline. When nothing names an area, the page says "Not stated".',
      'Times are shown in Malaysia time, only as precisely as they are known: to the second, to the minute, approximate (~) or the date only.',
      'Reasons given for an alert are linked to the news report or official statement they come from.',
      '"I got this too" counts are self-reported and not verified, and are labelled as such on the map.',
      'Every change to the alert log is checked by a script before it is published, and the full history is public on GitHub.',
    ));
}

function privacy(ctx) {
  return section('Privacy',
    h('p', { text: 'MySiren Info collects as little as possible about you.' }),
    ul(
      'There are no accounts, cookies, analytics, trackers or ads.',
      'If you pick Light or Dark in the theme menu, your browser remembers it on your device. System, the default, saves nothing.',
      'The Guide guesses your phone brand from information your browser already shares. The guess stays in your browser and is never sent anywhere.',
      ['The Guide\'s iPhone and Android mockups show your current time and, where your browser allows it, your battery level. Both stay in your browser. Their weather widgets ask ', link('https://open-meteo.com', 'Open-Meteo'), ' for the weather in one Malaysian city: the one nearest the Cloudflare data centre that serves you, or Kuala Lumpur. Your browser\'s location is never used, but Open-Meteo sees your IP address, as any site your browser contacts does.'],
      ['"I got this too" asks for your state, then adds one to a public counter for that alert and state at ', link(ctx.config.abacus?.base_url || 'https://abacus.jasoncameron.dev', 'Abacus'), '. Nothing else about you is sent. Your browser also saves a small note that you reported it, so you are not asked again for 7 days. It stays on your device, and clearing this site\'s data removes it.'],
      ['The Submit forms are run by ', link('https://tally.so', 'Tally'), '. They collect only what you upload and type, including an optional email so I can follow up. Submissions are deleted from Tally within 30 days, including the original screenshot, the raw output and your email. Only the details published on the alert’s page are kept, and screenshots are cropped to the alert before anything is published.'],
      'Previewing an alert plays the sound and voice inside your browser. Nothing is sent.',
      'Cloudflare, which delivers this site, sees your connection as any web host does. MySiren Info does not store it.',
      'Links to other sites, such as news articles, Reddit or GitHub, take you to those sites, and their own privacy policies apply there.',
    ));
}

function disclaimers() {
  return section('Disclaimers',
    ul(
      'MySiren Info is an unofficial log, for reference and learning only. It is not a warning service: always rely on the alert on your phone and on official sources.',
      'For official information and instructions during an emergency, follow MCMC, NADMA, the police, the fire and rescue department and other authorities.',
      'MySiren Info is updated by hand and can be late, incomplete or wrong. An alert may have reached more places, or fewer, than shown here.',
      'Setup guides and phone mockups are drawn to look like each phone, but menus differ between models and software versions. If your phone looks different, search its settings for "emergency alerts".',
      'MySiren Info takes reasonable care with what it publishes, but accepts no liability for any loss, injury or damage arising directly or indirectly from using this site or its data.',
      'MySiren Info is an independent, non-commercial project. It is not affiliated with or endorsed by MCMC, NADMA, any mobile network, any phone maker or any other organisation named on this site.',
      'The site is provided as it is, with no guarantee that it is accurate, complete or available at all times. Other sites linked from here are outside MySiren Info\'s control.',
    ));
}

function aiDeclaration() {
  return section('AI declaration',
    h('p', { text: 'MySiren Info was built with Claude, an AI model made by Anthropic. Most of the code and first drafts were written with it, then refined deliberately and repeatedly so that what you see is useful, easy to understand and easy to use.' }),
    h('p', { text: 'No alert on this site is made up. Every alert comes from a real phone, its text is copied exactly, and every reason is tied to a source.' }),
    h('p', { text: 'I have a basic background in programming and software engineering, but my career is in IT administration and IT infrastructure. AI let me build a site of this size; deciding what it should say, and checking that it is right, is still my job.' }));
}

function attributions(ctx) {
  return section('Attributions',
    h('h3', { text: 'Alert texts' }),
    h('p', { text: 'Alert texts are reproduced from official MySiren cell broadcasts, sent by MCMC with NADMA. Their wording belongs to the issuing agency.' }),
    h('h3', { text: 'Screenshots' }),
    h('p', null, 'Some screenshots were shared publicly by other people, and are used with credit. Each one is credited under Sources on its alert\'s page. If one of them is yours and you would like it credited differently or removed, email ', link('mailto:contact@mokumoki.dev', 'contact@mokumoki.dev'), '.'),
    h('h3', { text: 'Map data' }),
    h('p', null, 'State boundaries from ', link('https://www.geoboundaries.org', 'geoBoundaries'), ' (OpenStreetMap), under the Open Database License 1.0. © OpenStreetMap contributors.'),
    h('h3', { text: 'Weather data' }),
    h('p', null, 'The weather in the Guide\'s phone mockups is from ', link('https://open-meteo.com', 'Open-Meteo'), ', under CC BY 4.0.'),
    h('h3', { text: 'Licence' }),
    h('p', null, 'The alert log (', link(ctx.config.data_url, 'alerts.json'), ') is CC BY 4.0, and the site code is MIT. If you reuse the data, credit MySiren Info.'));
}

export function render(root, ctx, params) {
  setTitle('About');

  const page = h('div', { class: 'wrap about-page' },
    pageHead('About MySiren Info', 'What this site is, where the data comes from, and who runs it.'),
    h('p', {},
      'MySiren Info is an unofficial log of every MySiren cell broadcast alert seen in Malaysia: when each one arrived, its exact words, its tier and where it reached. ',
      'The data is open: every alert is in ', link(ctx.config.data_url, 'alerts.json'),
      ' and the code and data are on ', link(GITHUB_REPO, 'GitHub'), '.'),
    section('About me',
      h('p', { text: 'MySiren Info is built and run by one person in Malaysia.' }),
      profileCard()),
    factuality(),
    privacy(ctx),
    disclaimers(),
    aiDeclaration(),
    attributions(ctx));

  root.replaceChildren(page);
}
