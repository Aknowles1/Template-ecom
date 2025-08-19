export const currency = (n, currency = 'USD', locale = 'en-US') =>
  new Intl.NumberFormat(locale, { style: 'currency', currency }).format(n);

export function pluralize(word, count) { return count === 1 ? word : word + 's'; }

