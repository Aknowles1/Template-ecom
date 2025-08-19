import { el } from '../utils/dom.js';
import { currency } from '../utils/format.js';
import { store } from '../store.js';

export function ProductCard(product) {
  const { id, name, price, compareAt, image, tag } = product;
  return el('article', { class: 'card' }, [
    el('a', { class: 'media', href: `#/product/${id}`, 'aria-label': name }, [
      el('img', { src: image, alt: name, loading: 'lazy' }),
    ]),
    el('div', { class: 'content' }, [
      el('div', { class: 'row' }, [
        el('strong', {}, name),
        tag ? el('span', { class: 'badge' }, tag) : null,
      ]),
      el('div', { class: 'row' }, [
        el('span', { class: 'price' }, currency(price)),
        compareAt ? el('span', { class: 'price old' }, currency(compareAt)) : null,
        el('div', { class: 'spacer' }),
        el('button', { class: 'btn', onclick: () => { store.actions.addToCart(id, 1); store.actions.toast('Added to cart'); } }, 'Add to cart')
      ])
    ])
  ]);
}

