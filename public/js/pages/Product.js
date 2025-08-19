import { el } from '../utils/dom.js';
import { store } from '../store.js';
import { getProduct } from '../services/api.js';
import { currency } from '../utils/format.js';

export async function ProductPage(params) {
  const { id } = params;
  const product = await getProduct(id);
  if (!product) {
    return el('div', {}, [
      el('h2', {}, 'Product not found'),
      el('a', { href: '#/' }, 'Back home')
    ]);
  }

  const qtyInput = el('input', { type: 'number', min: '1', value: '1', class: 'input', style: 'width: 80px' });

  return el('section', { class: 'product-page mt-3' }, [
    el('div', { class: 'media' }, [
      el('img', { src: product.image, alt: product.name })
    ]),
    el('div', {}, [
      el('h2', {}, product.name),
      el('div', { class: 'row mt-2' }, [
        el('strong', { class: 'price' }, currency(product.price)),
        product.compareAt ? el('span', { class: 'price old' }, currency(product.compareAt)) : null
      ]),
      el('p', { class: 'text-dim mt-3' }, 'This is a demo product. Replace with your product description and details.'),
      el('div', { class: 'row mt-3' }, [
        qtyInput,
        el('button', { class: 'btn', onclick: () => { store.actions.addToCart(product.id, parseInt(qtyInput.value || '1', 10)); store.actions.toast('Added to cart'); } }, 'Add to cart')
      ]),
      el('div', { class: 'mt-3' }, [
        el('a', { class: 'btn ghost', href: '#/' }, 'Back to products')
      ])
    ])
  ]);
}

