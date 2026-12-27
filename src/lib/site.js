// Contenido fijo del sitio (no editable desde el panel).

export const SITE_DOMAIN = import.meta.env.VITE_SITE_DOMAIN || 'opticaschellhastuc.com';

export const productUrl = (slug) => `${SITE_DOMAIN}/producto/${slug}`;
export const promoUrl = (slug) => `${SITE_DOMAIN}/promocion/${slug}`;

export const HOURS = ['Lun a vie de 9 a 13 y de 17 a 21 h', 'Sábados de 9 a 13 h'];

// Dejar en '' una red que no se use: el link no se muestra.
export const SOCIAL = {
  instagram: 'https://www.instagram.com/opticaschellhastuc/',
  facebook: 'https://www.facebook.com/share/1G4g6C74Ap/?mibextid=wwXIfr',
};

// Mapa de cada local: se arma con la Zona y la Dirección cargadas en Ajustes.
// Se antepone el nombre del negocio para que Google Maps caiga en la ficha de la óptica y no solo en la calle.
export const branchMapQuery = (b) => ['Ópticas Schellhas', b?.address, b?.name, 'Tucumán'].map((x) => x?.trim()).filter(Boolean).join(', ');
export const mapEmbedUrl = (query) => `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`;
// "Cómo llegar": el link de Google Maps cargado en Ajustes o, si no hay, una búsqueda por la dirección.
export const branchMapsLink = (b) => b?.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branchMapQuery(b))}`;

export const BRANCHES_FALLBACK = [
  { key: 'yerba-buena', name: 'Yerba Buena', address: 'Av. Solano Vera 25', mapsUrl: 'https://maps.app.goo.gl/C78hBzC2PSL8bQk1A' },
  { key: 'centro', name: 'San Miguel de Tucumán', address: '24 de Septiembre 680', mapsUrl: 'https://maps.app.goo.gl/73yzEunKDhd3f2Wi8' },
];
