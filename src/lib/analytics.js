const GA_ID = import.meta.env.VITE_GA_ID;

let loaded = false;

export function initAnalytics() {
  if (!GA_ID || loaded || typeof window === 'undefined') return;
  loaded = true;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  // Las páginas vistas se mandan a mano en cada cambio de ruta (SPA).
  window.gtag('config', GA_ID, { send_page_view: false });
}

export function trackPageView(path) {
  if (!GA_ID || !window.gtag) return;
  window.gtag('event', 'page_view', { page_path: path, page_location: window.location.href, page_title: document.title });
}

export function trackEvent(name, params = {}) {
  if (!GA_ID || !window.gtag) return;
  window.gtag('event', name, params);
}

/** item_name se registra en GA4 como dimensión personalizada para ver los más consultados. */
export const trackProductView = (product) =>
  trackEvent('view_item', { item_name: product.name, item_category: product.category?.name, items: [{ item_id: String(product.id), item_name: product.name }] });

export const trackWhatsApp = ({ itemName, branch, origin }) =>
  trackEvent('whatsapp_click', { item_name: itemName || '(general)', branch, origin });
