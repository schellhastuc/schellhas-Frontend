# schellhas-Frontend

Catálogo web y panel interno de Ópticas Schellhas. React + Vite + Tailwind CSS + React Router + TanStack Query.

## Puesta en marcha

1. Tener el backend corriendo en `http://localhost:4000` (ver `schellhas-Backend`).
2. `npm install` (no hace falta `.env`: las dos variables funcionan con su valor por defecto, ver `.env.example`).
3. `npm run dev` → `http://localhost:5173`. Vite redirige `/api` al backend.

`npm run build` genera `dist/` para publicar. `npm run lint` corre oxlint.

## Rutas

**Catálogo público:** `/`, `/catalogo`, `/catalogo/:categoria`, `/promociones` (→ catálogo con promos), `/producto/:slug`, `/promocion/:slug` (promoción libre), `/servicios`, `/quienes-somos`, `/opinion/:token` (formulario de opinión).

**Panel interno:** `/admin/login`, `/admin/productos`, `/admin/categorias`, `/admin/promociones`, `/admin/portada`, `/admin/servicios`, `/admin/precios`, `/admin/opiniones`, `/admin/ajustes`.

## Cosas a saber

- **WhatsApp:** todos los botones usan `useWhatsApp().openWhatsApp(...)` (`src/context/WhatsAppContext.jsx`), que primero pregunta con qué local hablar (Centro o Yerba Buena) y después abre el chat. Los números se editan en *Ajustes* del panel.
- **Contenido fijo** (Cómo comprar, Quiénes somos, Dónde estamos, horarios, redes, mapa): `src/components/public/Sections.jsx` y `src/lib/site.js`.
- **Mapas:** se arman solos con la zona y dirección de cada local cargadas en *Ajustes* (y el link de Google Maps opcional para "Cómo llegar").
- **Dominio** de los links en los mensajes de WhatsApp: `VITE_SITE_DOMAIN`, por defecto `opticaschellhastuc.com` (`src/lib/site.js`).
- **Fotos del panel:** se achican en el navegador a máx. 1600px antes de subirlas y se suben de a una (`src/lib/shrinkImage.js`), por el límite de 4,5 MB por envío de Vercel.
- **Imágenes fijas:** `public/local.jpg` (Quiénes somos del inicio), `public/local-centro.jpg` y `public/local-yerba-buena.jpg` (página Quiénes somos), logos en `public/logo-*.png`.

## Deploy en Vercel

- Preset **Vite** (build `npm run build`, salida `dist`). No hace falta cargar variables: `VITE_API_URL` debe quedar **vacía**.
- `vercel.json` reenvía `/api/*` al backend (reemplazar ahí la URL del backend) y sirve `index.html` en el resto de las rutas (SPA).
  Así la cookie de sesión del panel es del mismo sitio y funciona también en Safari.
- Dominio: `opticaschellhastuc.com` y `www`, en *Settings → Domains*. Sumarlos a `FRONTEND_URL` del backend.
