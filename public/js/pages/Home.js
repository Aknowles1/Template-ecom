import { el } from '../utils/dom.js';
import { ProductGrid } from '../components/ProductGrid.js';

export function Home() {
  return el('div', {}, [
    el('section', { class: 'hero' }, [
      el('div', {}, [
        el('h1', {}, 'Discover new arrivals'),
        el('p', { class: 'muted' }, 'Curated picks, modern design, fast shipping.')
      ]),
      el('a', { class: 'btn', href: '#/cart' }, 'View Cart')
    ]),
    el('section', { class: 'mt-4' }, [
      ProductGrid()
    ])
  ]);
}
