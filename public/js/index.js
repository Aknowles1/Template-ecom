import { initRouter, navigateTo } from './router.js';
import { store } from './store.js';
import { Home } from './pages/Home.js';
import { ProductPage } from './pages/Product.js';
import { CartPage } from './pages/Cart.js';
import { Header } from './components/Header.js';
import { Footer } from './components/Footer.js';
import { CartDrawer } from './components/CartDrawer.js';
import { Toast } from './components/Toast.js';

const app = document.getElementById('app');
const overlays = document.getElementById('overlays');

function mountShell() {
  // Header
  app.appendChild(Header());

  // Main view
  const main = document.createElement('main');
  main.className = 'container';
  main.id = 'view';
  app.appendChild(main);

  // Footer
  app.appendChild(Footer());

  // Overlays
  overlays.appendChild(CartDrawer());
  overlays.appendChild(Toast());
}

function mountRoutes() {
  const routes = {
    '/': Home,
    '/product/:id': ProductPage,
    '/cart': CartPage,
  };
  initRouter(routes, document.getElementById('view'));
}

async function bootstrap() {
  mountShell();
  store.hydrate();
  await store.actions.loadProducts();
  mountRoutes();
}

bootstrap();

// Expose navigate for simple anchor handling in static links
window.appNav = navigateTo;

