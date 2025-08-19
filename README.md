# ShopStarter — Ecommerce Frontend Bootstrap

A modern, responsive, framework-free ecommerce starter you can deploy as static files on a Linux droplet (e.g., DigitalOcean). It uses native ES modules and a tiny reactive store — no build step, no npm install required.

## Features

- Modern dark UI, responsive grid and components
- Reactive state (cart/search) with a simple observable store
- Hash router with basic pages (Home, Product, Cart)
- Cart drawer + persistent cart via localStorage
- Mock product API ready to swap for real endpoints

## Project Structure

- `public/`: Web root to deploy
  - `index.html`: Shell that loads styles and JS modules
  - `css/`: Variables, base resets, components, utilities
  - `js/`: App modules (router, store, components, pages)
    - `services/api.js`: Mock products (replace with real API)
    - `services/storage.js`: localStorage helpers
    - `components/*`: Header, ProductGrid, CartDrawer, Toast, etc.
    - `pages/*`: Home, Product, Cart views
  - `assets/`: Place images/icons here if you add your own

## Local Development

- Serve the `public/` folder with any static server:
  - Python: `cd public && python3 -m http.server 8080`
  - Busybox: `busybox httpd -f -p 8080 -h public`
  - Node (if installed): `npx http-server public -p 8080` (optional)
- Open `http://localhost:8080`.
- Notes:
  - Uses hash routing (`#/...`), so no special server config needed locally.
  - If using Cloudflare or a proxy locally, ensure it forwards static files unmodified.

## Deployment — Nginx on Ubuntu (DigitalOcean Droplet)

1) SSH into your droplet

- `ssh root@YOUR_DROPLET_IP`

2) Install Nginx

- `sudo apt update && sudo apt install -y nginx`
- Check: `systemctl status nginx` (should be active)

3) Create a deploy directory and copy files

- `sudo mkdir -p /var/www/shopstarter`
- Upload your repo (e.g., `git clone` or `scp -r . /var/www/shopstarter`)
- The web root must point to `/var/www/shopstarter/public`
- Permissions: `sudo chown -R www-data:www-data /var/www/shopstarter`

4) Configure Nginx server block

- Create `/etc/nginx/sites-available/shopstarter` with:

```
server {
    listen 80;
    server_name YOUR_DOMAIN_OR_IP;

    root /var/www/shopstarter/public;
    index index.html;

    # Serve static files
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Optional: basic security headers
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options DENY;
    add_header X-XSS-Protection "1; mode=block";
}
```

- Enable the site:
  - `sudo ln -s /etc/nginx/sites-available/shopstarter /etc/nginx/sites-enabled/shopstarter`
  - `sudo nginx -t` (config test)
  - `sudo systemctl reload nginx`

5) (Optional) HTTPS with Let’s Encrypt

- `sudo apt install -y certbot python3-certbot-nginx`
- `sudo certbot --nginx -d your-domain.com -d www.your-domain.com`

6) Update deployments

- Pull latest changes to `/var/www/shopstarter` and reload Nginx if needed.
- Zero-downtime option: sync to a new dir, then atomically update a symlink pointing to `public`.

## CI (GitHub Actions)

This repo ships with a minimal CI workflow that:
- Verifies expected structure (presence of `public/` and key files)
- Performs basic `index.html` checks (module script and mount)
- Packages `public/` as `site.tgz` and uploads as an artifact

Where to find it:
- `.github/workflows/ci.yml`

Usage:
- Runs on every push and pull request.
- Download the `public-site` artifact from the workflow run summary. You can `scp`/`rsync` the contents to your droplet and reload Nginx.

Optional deployment step (example):
- Add a separate workflow triggered on `workflow_dispatch` that uses SSH + `rsync` to sync `public/` to `/var/www/shopstarter/public`. You will need GitHub secrets (e.g., `SSH_HOST`, `SSH_USER`, `SSH_KEY`). If you want, I can add this template for you.

## Cloudflare (Optional)

- Set DNS A record to the droplet IP and enable proxying.
- SSL/TLS mode: “Full (strict)” once your Nginx has a valid certificate.
- Enable Brotli, set a page rule (or Cache Rules) to cache static assets (e.g., `/css/*`, `/js/*`, `/assets/*`).
- Consider a Cache-Control header on Nginx for static files (e.g., `max-age=31536000, immutable`).

## Customizing / Next Steps

- Replace mock images and data in `js/services/api.js` with your API.
- Wire the cart/checkout to your backend or a provider (Stripe, etc.).
- Add analytics, error tracking, and SEO tags as needed.
- Consider a CDN for static assets for global performance.

## Backend Integration (Replacing Mock Data)

Below is a practical path to replace `js/services/api.js` with a real backend while keeping this frontend static.

- API base URL
  - Easiest: hardcode in `public/js/services/api.js` (e.g., `const API_BASE = 'https://api.example.com'`).
  - Flexible (recommended): serve a runtime config JSON (`/config.json`) from Nginx so you can change backends without redeploys. Load it before calling the API and inject an `API_BASE` variable.

- Minimal API contract
  - `GET /products?search=&page=&limit=` → returns `{ items: Product[], total: number }` or a plain `Product[]`.
  - `GET /products/:idOrSlug` → returns a single `Product`.
  - Product schema (example):
    - `id: string`, `slug: string`, `name: string`, `description?: string`
    - `price_cents: number`, `compare_at_cents?: number`
    - `image_url: string` (or `images: string[]`)
    - `inventory?: number`, `sku?: string`, `tags?: string[]`, `updated_at: string`

- Example `services/api.js` using fetch

```js
// public/js/services/api.js
const API_BASE = 'https://api.example.com'; // or read from window.RUNTIME_CONFIG.API_BASE

function mapProduct(p) {
  return {
    id: p.id,
    name: p.name,
    price: p.price_cents / 100,
    compareAt: p.compare_at_cents ? p.compare_at_cents / 100 : undefined,
    image: p.image_url,
    tag: p.tags?.[0],
  };
}

export async function getProducts(search = '') {
  const url = new URL(API_BASE + '/products');
  if (search) url.searchParams.set('search', search);
  const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
  if (!res.ok) throw new Error('Failed to load products');
  const data = await res.json();
  const items = Array.isArray(data) ? data : data.items;
  return items.map(mapProduct);
}

export async function getProduct(idOrSlug) {
  const res = await fetch(`${API_BASE}/products/${encodeURIComponent(idOrSlug)}`, { headers: { 'Accept': 'application/json' } });
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error('Failed to load product');
  }
  return mapProduct(await res.json());
}
```

- CORS
  - If your API is on a different domain, enable CORS to allow your site origin: `Access-Control-Allow-Origin: https://your-site.example`.
  - For public catalog reads, avoid secrets/tokens in the browser. Keep admin endpoints authenticated server-side.

- Search, pagination, sorting
  - Support `search`, `page`, `limit`, `sort` server-side to keep responses small.
  - In the frontend, we already filter client-side; you can switch to server-side search by passing the search query to `getProducts`.

### Storing Product Images (Best Practices)

- Storage
  - Use object storage with CDN: DigitalOcean Spaces, AWS S3 (+ CloudFront), or Cloudflare R2 (+ Cloudflare CDN/Images).
  - Keep images outside your app server for scalability and caching.

- Paths and naming
  - Structure: `products/{product_id}/main.jpg`, `products/{product_id}/gallery/01.jpg`.
  - Prefer immutable URLs with versioning or content hashes: `main.abcd1234.jpg` to enable long cache.

- Optimization
  - Generate responsive variants (e.g., 320/640/960/1280 widths); serve WebP/AVIF when possible.
  - Add `Cache-Control: public, max-age=31536000, immutable` to image responses.
  - In HTML, set `width`/`height` or use CSS aspect-ratio to reduce layout shift; use `loading="lazy"` (already used).

- Access
  - Public read, private write: restrict write access via your backend; the frontend should only read public URLs.
  - If using signed URLs, generate them server-side and return to the frontend.

### Product Data Tips

- Use integer cents for prices in your backend; convert to floats in the UI only for display.
- Use stable `id` and human-readable `slug` for product pages.
- Track `inventory` and hide/disable “Add to cart” accordingly.
- Keep `tags[]`, `category`, and attributes to support filters and facets later.

### Nginx and Cloudflare Notes

- If proxying through Cloudflare, cache static assets (`/css`, `/js`, `/assets`) aggressively; bypass caching for API responses.
- For API responses, add `ETag`/`Last-Modified` and reasonable `Cache-Control` (e.g., `max-age=60, stale-while-revalidate=30`).
- Consider a separate subdomain for the API (e.g., `api.your-domain.com`).

## Accessibility & Performance Practices

- Keyboard-operable drawer and buttons, visible focus rings
- Semantic elements, status messages via ARIA live region (Toast)
- Lightweight: no runtime dependencies, minimal JS and CSS

## License

MIT
