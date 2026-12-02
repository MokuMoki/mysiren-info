// Two-sided profile card, ported from airquality.mokumoki.dev/about (without the secret-code button).
// Front: MokuMoki (Reddit, GitHub). Back: Cheng Wei Lun (Facebook, LinkedIn). Click anywhere but a link to flip.
import { h } from './util.js';

const EMAIL = 'contact@mokumoki.dev';
const KOFI = 'https://ko-fi.com/Q4L3292ZCJ';
const SVG = 'http://www.w3.org/2000/svg';

const MARKS = {
  github: '<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>',
  linkedin: '<path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/>',
  facebook: '<path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6 4.39 10.98 10.13 11.88v-8.4H7.08v-3.48h3.05V9.43c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.23 2.69.23v2.96h-1.51c-1.5 0-1.96.93-1.96 1.88v2.25h3.33l-.53 3.48h-2.8v8.4C19.61 23.05 24 18.07 24 12.07z"/>',
  reddit: '<ellipse cx="12" cy="14.6" rx="8.2" ry="5.9"/><circle cx="4.3" cy="11.2" r="2.1"/><circle cx="19.7" cy="11.2" r="2.1"/><circle cx="17.4" cy="3.6" r="1.9"/><path d="M12 8.8 13.3 2.6l4.1.9" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8.8" cy="13.7" r="1.35" fill="var(--profile-brand, #fff)"/><circle cx="15.2" cy="13.7" r="1.35" fill="var(--profile-brand, #fff)"/><path d="M8.9 17.1c1.9 1.3 4.3 1.3 6.2 0" fill="none" stroke="var(--profile-brand, #fff)" stroke-width="1.2" stroke-linecap="round"/>',
  email: '<path d="M2 5.5A1.5 1.5 0 0 1 3.5 4h17A1.5 1.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5v-13zm2.2.5 7.8 6.2L19.8 6H4.2zM20 7.7l-7.4 5.9a1 1 0 0 1-1.2 0L4 7.7V18h16V7.7z"/>',
  kofi: '<path d="M2.5 6.5h14.2v6.3a6.2 6.2 0 0 1-6.2 6.2H8.7a6.2 6.2 0 0 1-6.2-6.2z" fill="currentColor"/><path d="M16.7 8.6h1.6a3.1 3.1 0 0 1 0 6.2h-1.9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M9.6 15.4 6.9 12.8a1.75 1.75 0 0 1 2.7-2.2 1.75 1.75 0 0 1 2.7 2.2z" fill="var(--kofi-fill)"/>',
};

// Static, trusted markup only (constants above), parsed via DOMParser rather than innerHTML.
function icon(name, size = 18, cls) {
  const doc = new DOMParser().parseFromString(`<svg xmlns="${SVG}" viewBox="0 0 24 24">${MARKS[name]}</svg>`, 'image/svg+xml');
  const svg = document.importNode(doc.documentElement, true);
  svg.setAttribute('width', size); svg.setAttribute('height', size);
  svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
  svg.setAttribute('fill', 'currentColor');
  if (cls) svg.setAttribute('class', cls);
  return svg;
}

function link(brand, href, label) {
  const external = brand !== 'email';
  const a = h('a', { class: 'profile-link', 'data-brand': brand, href, ...(external ? { target: '_blank', rel: 'noopener noreferrer me' } : {}) },
    icon(brand), h('span', { text: label }));
  a.addEventListener('click', (e) => e.stopPropagation()); // a link must not flip the card
  return a;
}

function kofi() {
  const a = h('a', { class: 'kofi-button', href: KOFI, target: '_blank', rel: 'noopener noreferrer' },
    icon('kofi', 22, 'kofi-button__cup'), 'Support on Ko-fi', h('span', { class: 'sr-only', text: ' (opens in a new tab)' }));
  a.addEventListener('click', (e) => e.stopPropagation());
  return a;
}

function face(side) {
  const front = side === 'front';
  return h('div', { class: `profile-card__face profile-card__face--${side}` },
    h('img', {
      class: 'profile-card__photo', width: 112, height: 112, loading: 'lazy', decoding: 'async',
      src: front ? '/assets/profile/mokumoki.jpg' : '/assets/profile/cheng-wei-lun.jpg',
      alt: front ? 'MokuMoki\'s avatar: a drawing of Hitori "Bocchi" Gotoh from Bocchi the Rock!' : 'Photo of Cheng Wei Lun',
    }),
    h('p', { class: 'profile-card__name', text: front ? 'MokuMoki' : 'Cheng Wei Lun' }),
    h('p', { class: 'profile-card__role', text: front ? 'Creator of mySiren Info' : 'IT Administrator' }),
    h('div', { class: 'profile-card__links' }, front
      ? [link('reddit', 'https://www.reddit.com/user/NicholasCWL/', 'Reddit'), link('github', 'https://github.com/MokuMoki', 'GitHub')]
      : [link('facebook', 'https://www.facebook.com/nicholascwl25/', 'Facebook'), link('linkedin', 'https://www.linkedin.com/in/nicholascwl25/', 'LinkedIn')]),
    h('div', { class: 'profile-card__support' }, kofi()),
    link('email', `mailto:${EMAIL}`, EMAIL),
  );
}

export function profileCard() {
  const front = face('front'), back = face('back');
  const card = h('div', { class: 'profile-card', 'data-flipped': 'false' }, h('div', { class: 'profile-card__inner' }, front, back));
  const hint = h('button', { type: 'button', class: 'profile-hint', 'aria-pressed': 'false', text: 'Tap or click the card to meet the person behind the name.' });
  const set = (flipped) => {
    card.dataset.flipped = String(flipped);
    hint.setAttribute('aria-pressed', String(flipped));
    // The face turned away is hidden from screen readers and the tab order.
    front.inert = flipped; front.setAttribute('aria-hidden', String(flipped));
    back.inert = !flipped; back.setAttribute('aria-hidden', String(!flipped));
  };
  const flip = () => set(card.dataset.flipped !== 'true');
  card.addEventListener('click', (e) => { if (!e.target.closest('a, button')) flip(); });
  hint.addEventListener('click', flip);
  set(false);
  return h('div', { class: 'profile' }, card, hint);
}
