import { qs } from './utils/dom.js';

function parseLocation() {
  const hash = window.location.hash || '#/';
  return hash.replace(/^#/, '');
}

function pathToRegex(path) {
  const regex = path.replace(/:\w+/g, '([^/]+)');
  return new RegExp(`^${regex}$`);
}

function getParams(match, path) {
  const values = match.slice(1);
  const keys = Array.from(path.matchAll(/:(\w+)/g)).map(r => r[1]);
  return Object.fromEntries(keys.map((k, i) => [k, values[i]]));
}

export function initRouter(routes, mountEl) {
  async function render() {
    const location = parseLocation();
    const route = Object.keys(routes).find(p => pathToRegex(p).test(location));
    const view = route ? routes[route] : routes['/'];

    const match = route ? location.match(pathToRegex(route)) : null;
    const params = match ? getParams(match, route) : {};

    const el = await view(params);
    mountEl.replaceChildren(el);
  }

  window.addEventListener('hashchange', render);
  window.addEventListener('load', render);
  render();
}

export function navigateTo(path) {
  if (!path.startsWith('#')) path = `#${path}`;
  if (window.location.hash === path) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = path;
  }
}

