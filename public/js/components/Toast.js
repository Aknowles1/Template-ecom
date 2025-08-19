import { el } from '../utils/dom.js';
import { store } from '../store.js';

export function Toast() {
  const root = el('div', { class: 'toast', role: 'status', 'aria-live': 'polite' });

  function render() {
    const s = store.getState();
    if (s.ui.toast) {
      root.textContent = s.ui.toast;
      root.classList.add('show');
    } else {
      root.classList.remove('show');
    }
  }
  store.subscribe(render);
  return root;
}

