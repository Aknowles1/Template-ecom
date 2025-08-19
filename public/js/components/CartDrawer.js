import { el } from '../utils/dom.js';
import { store } from '../store.js';
import { currency } from '../utils/format.js';

export function CartDrawer() {
  const backdrop = el('div', { class: 'drawer-backdrop', 'aria-hidden': 'true' });
  const root = el('aside', { class: 'drawer', role: 'dialog', 'aria-label': 'Cart' }, [
    el('div', { class: 'head' }, [
      el('strong', {}, 'Your Cart'),
      el('button', { class: 'btn ghost', onclick: () => store.actions.toggleCart(false) }, 'Close')
    ]),
    el('div', { class: 'body' }),
    el('div', { class: 'foot' }, [
      el('div', { class: 'row' }, [
        el('div', { class: 'spacer' }),
        el('button', { class: 'btn', onclick: () => store.actions.toast('Checkout flow not implemented') }, 'Checkout')
      ])
    ])
  ]);

  backdrop.addEventListener('click', () => store.actions.toggleCart(false));

  function render() {
    const s = store.getState();
    const open = s.ui.cartOpen;
    root.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);

    const products = s.products;
    const byId = Object.fromEntries(products.map(p => [p.id, p]));
    const list = root.querySelector('.body');

    if (!s.cart.items.length) {
      list.replaceChildren(el('div', { class: 'text-dim' }, 'Your cart is empty.'));
      root.querySelector('.foot').style.display = 'none';
      return;
    }

    root.querySelector('.foot').style.display = '';

    const nodes = s.cart.items.map(({ id, qty }) => {
      const p = byId[id];
      if (!p) return null;
      const subtotal = p.price * qty;
      return el('div', { class: 'cart-item' }, [
        el('img', { src: p.image, alt: p.name }),
        el('div', {}, [
          el('div', {}, p.name),
          el('div', { class: 'text-dim text-sm' }, currency(p.price)),
          el('div', { class: 'qty mt-2' }, [
            el('button', { onclick: () => store.actions.setQty(id, qty - 1) }, '–'),
            el('span', {}, String(qty)),
            el('button', { onclick: () => store.actions.setQty(id, qty + 1) }, '+')
          ])
        ]),
        el('div', { class: 'row' }, [
          el('strong', {}, currency(subtotal)),
          el('button', { class: 'btn ghost', onclick: () => store.actions.removeFromCart(id) }, 'Remove')
        ])
      ]);
    }).filter(Boolean);

    const total = s.cart.items.reduce((sum, it) => sum + (byId[it.id]?.price || 0) * it.qty, 0);
    list.replaceChildren(...nodes, el('div', { class: 'divider' }), el('div', { class: 'row' }, [
      el('strong', {}, 'Total'),
      el('div', { class: 'spacer' }),
      el('strong', {}, currency(total))
    ]));
  }

  store.subscribe(render);
  render();

  const frag = document.createDocumentFragment();
  frag.append(backdrop, root);
  return frag;
}

