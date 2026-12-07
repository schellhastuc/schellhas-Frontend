// Contenido fijo del sitio (no editable desde el panel).

export const SITE_DOMAIN = import.meta.env.VITE_SITE_DOMAIN || 'schellhas.com.ar';

export const productUrl = (slug) => `${SITE_DOMAIN}/producto/${slug}`;

export const HOURS = ['Lunes a viernes de 9 a 13 y de 17 a 21 h', 'Sábados de 9 a 13 h'];

// Dejar en '' una red que no se use: el link no se muestra.
export const SOCIAL = {
  instagram: 'https://www.instagram.com/opticaschellhastuc/',
  facebook: '',
};

// Mapa de cada local: `query` es lo que se busca en el mapa embebido y `link` el botón "Cómo llegar".
export const BRANCH_MAPS = {
  centro: {
    query: 'Optica Schellhas, Av. 24 de Septiembre 680, San Miguel de Tucumán, Tucumán',
    link: 'https://maps.app.goo.gl/73yzEunKDhd3f2Wi8',
  },
  'yerba-buena': {
    query: 'Ópticas Schellhas, Av. Solano Vera 25, Yerba Buena, Tucumán',
    link: 'https://maps.app.goo.gl/C78hBzC2PSL8bQk1A',
  },
};

export const mapEmbedUrl = (query) => `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`;

export const BRANCHES_FALLBACK = [
  { key: 'yerba-buena', name: 'Yerba Buena', address: 'Av. Solano Vera 25' },
  { key: 'centro', name: 'San Miguel de Tucumán', address: '24 de Septiembre 680' },
];
