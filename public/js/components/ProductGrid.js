import { el } from '../utils/dom.js';
import { store } from '../store.js';
import { ProductCard } from './ProductCard.js';

export function ProductGrid() {
  const root = el('div', { class: 'grid cols-3', role: 'list' });

  function render() {
    const s = store.getState();
    const q = s.ui.search?.toLowerCase() || '';
    const items = s.products.filter(p => p.name.toLowerCase().includes(q));
    root.replaceChildren(...items.map(ProductCard));
  }
  render();
  store.subscribe(render);
  return root;
}

