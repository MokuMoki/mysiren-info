// About page (#/about): About me, Factuality, Privacy, Disclaimers, AI declaration, Attributions.
// Text only, no external scripts. The FAQ has its own page (js/pages/faq.js). Wording: locales/<code>/about.js.
import { h, setTitle, pageHead } from '../util.js';
import { profileCard } from '../profile.js';
import { t, tn } from '../i18n.js';

const GITHUB_REPO = 'https://github.com/MokuMoki/mysiren-info';

function link(href, text) {
  return h('a', { href, text });
}

const ul = (...items) => h('ul', { class: 'about-list' }, items.map((i) => h('li', null, ...[].concat(i))));
const section = (title, ...body) => h('section', { class: 'about-sec' }, h('h2', { text: title }), ...body);

/** about.<key>.1 … about.<key>.<n> as a list; links passes <name>…</name> link builders. */
const list = (key, n, links = {}) => ul(...Array.from({ length: n }, (_, i) => [tn(`${key}.${i + 1}`, links)]));
const to = (href) => (s) => link(href, s);

function factuality() {
  return section(t('about.facts.title'),
    h('p', { text: t('about.facts.intro') }),
    list('about.facts', 9));
}

function privacy(ctx) {
  return section(t('about.privacy.title'),
    h('p', { text: t('about.privacy.intro') }),
    list('about.privacy', 9, {
      meteo: to('https://open-meteo.com'),
      abacus: to(ctx.config.abacus?.base_url || 'https://abacus.jasoncameron.dev'),
      tally: to('https://tally.so'),
    }));
}

function disclaimers() {
  return section(t('about.disclaimers.title'), list('about.disclaimers', 7));
}

function aiDeclaration() {
  return section(t('about.ai.title'),
    ...[1, 2, 3].map((n) => h('p', { text: t('about.ai.' + n) })));
}

function attributions(ctx) {
  const EMAIL = 'contact@mokumoki.dev';
  const sub = (key, body) => [h('h3', { text: t(`about.attrib.${key}.title`) }), body];
  return section(t('about.attrib.title'),
    ...sub('alerts', h('p', { text: t('about.attrib.alerts') })),
    ...sub('shots', h('p', null, tn('about.attrib.shots', { email: link('mailto:' + EMAIL, EMAIL) }))),
    ...sub('map', h('p', null, tn('about.attrib.map', { gb: to('https://www.geoboundaries.org') }))),
    ...sub('weather', h('p', null, tn('about.attrib.weather', { meteo: to('https://open-meteo.com') }))),
    ...sub('licence', h('p', null, tn('about.attrib.licence', { json: to(ctx.config.data_url) }))));
}

export function render(root, ctx, params) {
  setTitle(t('about.tab'));

  const page = h('div', { class: 'wrap about-page' },
    pageHead(t('about.title'), t('about.sub')),
    h('p', {}, tn('about.intro', { json: to(ctx.config.data_url), github: to(GITHUB_REPO) })),
    section(t('about.me.title'),
      h('p', { text: t('about.me.body') }),
      profileCard(),
      h('h3', { text: t('about.apps.title') }),
      h('a', { class: 'app-card', href: 'https://airquality.mokumoki.dev', target: '_blank', rel: 'noopener' },
        h('img', { src: '/assets/apps/airmalaysia.svg', alt: '', width: '40', height: '40' }),
        h('span', {},
          h('strong', { text: 'AirMalaysia' }),
          h('span', { class: 'app-card-desc', text: t('about.apps.airmalaysia') })))),
    factuality(),
    privacy(ctx),
    disclaimers(),
    aiDeclaration(),
    attributions(ctx));

  root.replaceChildren(page);
}
