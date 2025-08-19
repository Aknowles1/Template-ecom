import { el } from '../utils/dom.js';
import { store } from '../store.js';
import { currency, pluralize } from '../utils/format.js';

export function CartPage() {
  const root = el('section', { class: 'mt-3' });

  function render() {
    const s = store.getState();
    const byId = Object.fromEntries(s.products.map(p => [p.id, p]));
    const items = s.cart.items;
    const count = items.reduce((a, b) => a + b.qty, 0);
    const total = items.reduce((sum, it) => sum + (byId[it.id]?.price || 0) * it.qty, 0);

    if (!items.length) {
      root.replaceChildren(
        el('h2', {}, 'Your cart is empty'),
        el('p', { class: 'text-dim' }, 'Browse products and add to your cart.'),
        el('a', { class: 'btn mt-3', href: '#/' }, 'Continue shopping')
      );
      return;
    }

    const list = items.map(({ id, qty }) => {
      const p = byId[id];
      return el('div', { class: 'row surface px-3 py-3 mt-2' }, [
        el('div', {}, p.name),
        el('div', { class: 'spacer' }),
        el('div', {}, `${qty} × ${currency(p.price)}`),
        el('div', { style: 'width: 12px' }),
        el('button', { class: 'btn ghost', onclick: () => store.actions.removeFromCart(id) }, 'Remove')
      ]);
    });

    root.replaceChildren(
      el('h2', {}, `Cart (${count} ${pluralize('item', count)})`),
      ...list,
      el('div', { class: 'row mt-3' }, [
        el('strong', {}, 'Total'),
        el('div', { class: 'spacer' }),
        el('strong', {}, currency(total))
      ]),
      el('div', { class: 'row mt-3' }, [
        el('button', { class: 'btn', onclick: () => store.actions.toast('Checkout flow not implemented') }, 'Checkout'),
        el('button', { class: 'btn ghost', onclick: () => store.actions.clearCart() }, 'Clear cart')
      ])
    );
  }

  render();
  store.subscribe(render);
  return root;
}

