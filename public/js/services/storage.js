const prefix = 'shopstarter:';

export function getLocal(key, fallback = null) {
  try {
    const raw = localStorage.getItem(prefix + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

export function setLocal(key, value) {
  try { localStorage.setItem(prefix + key, JSON.stringify(value)); } catch {}
}

