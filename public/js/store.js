import { getProducts } from './services/api.js';
import { getLocal, setLocal } from './services/storage.js';

function createStore() {
  const state = {
    products: [],
    cart: {
      items: [], // {id, qty}
    },
    ui: {
      cartOpen: false,
      toast: null,
      search: '',
    },
  };

  const subscribers = new Set();
  function notify() { subscribers.forEach(fn => fn(getState())); }

  function getState() { return structuredClone(state); }

  function setState(patch) {
    Object.assign(state, patch);
    persist();
    notify();
  }

  function persist() {
    setLocal('cart', state.cart);
  }

  function hydrate() {
    const savedCart = getLocal('cart');
    if (savedCart) state.cart = savedCart;
  }

  function subscribe(fn) {
    subscribers.add(fn);
    return () => subscribers.delete(fn);
  }

  const actions = {
    async loadProducts() {
      const products = await getProducts();
      setState({ products });
    },
    toggleCart(open = !state.ui.cartOpen) {
      state.ui.cartOpen = open; notify();
    },
    setSearch(q) { state.ui.search = q; notify(); },
    addToCart(id, qty = 1) {
      const item = state.cart.items.find(i => i.id === id);
      if (item) item.qty += qty; else state.cart.items.push({ id, qty });
      persist(); notify();
    },
    removeFromCart(id) {
      state.cart.items = state.cart.items.filter(i => i.id !== id);
      persist(); notify();
    },
    setQty(id, qty) {
      const item = state.cart.items.find(i => i.id === id);
      if (!item) return; item.qty = Math.max(1, qty|0);
      persist(); notify();
    },
    clearCart() { state.cart.items = []; persist(); notify(); },
    toast(message, timeout = 2000) {
      state.ui.toast = message; notify();
      window.clearTimeout(actions._toastTimer);
      actions._toastTimer = window.setTimeout(() => { state.ui.toast = null; notify(); }, timeout);
    }
  };

  return { getState, setState, subscribe, actions, hydrate };
}

export const store = createStore();

