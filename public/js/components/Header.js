import { el } from '../utils/dom.js';
import { store } from '../store.js';
import { pluralize } from '../utils/format.js';

export function Header() {
  const root = el('header', { class: 'site-header' }, [
    el('div', { class: 'container bar' }, [
      el('a', { class: 'brand', href: '#/' }, [
        el('span', { class: 'dot', 'aria-hidden': 'true' }),
        'ShopStarter'
      ]),
      el('div', { class: 'search' }, [
        el('input', { class: 'input', type: 'search', placeholder: 'Search products…', 'aria-label': 'Search', oninput: (e) => store.actions.setSearch(e.target.value) }),
      ]),
      el('nav', { class: 'nav' }, [
        el('a', { href: '#/' }, 'Home'),
        el('a', { href: '#/cart' }, 'Cart'),
        el('button', { class: 'btn ghost', 'aria-label': 'Open cart', onclick: () => store.actions.toggleCart(true) }, [
          'Cart ', el('span', { class: 'pill', style: 'background: rgba(34,211,238,.2); color: var(--color-accent);' }, '0')
        ])
      ])
    ])
  ]);

  function renderCount() {
    const s = store.getState();
    const count = s.cart.items.reduce((a, b) => a + b.qty, 0);
    const pill = root.querySelector('.pill');
    if (pill) pill.textContent = String(count);
    root.querySelector('a[href="#/cart"]').textContent = `Cart (${count} ${pluralize('item', count)})`;
  }
  renderCount();
  store.subscribe(renderCount);
  return root;
}

