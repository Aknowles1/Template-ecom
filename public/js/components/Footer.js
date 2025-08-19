import { el } from '../utils/dom.js';

export function Footer() {
  const year = new Date().getFullYear();
  return el('footer', { class: 'site-footer' }, [
    el('div', { class: 'container bar' }, [
      el('div', {}, [`© ${year} ShopStarter`]),
      el('div', { class: 'row' }, [
        el('a', { href: 'https://opensource.org/licenses/MIT', target: '_blank', rel: 'noreferrer' }, 'MIT'),
        el('span', { class: 'text-dim' }, '•'),
        el('a', { href: '#/' }, 'Home')
      ])
    ])
  ]);
}

