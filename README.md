# schellhas-Frontend

Catálogo web y panel interno de Ópticas Schellhas. React + Vite + Tailwind CSS + React Router + TanStack Query.

## Puesta en marcha

1. Tener el backend corriendo en `http://localhost:4000` (ver `schellhas-Backend`).
2. `cp .env.example .env` (en desarrollo puede quedar todo vacío salvo `VITE_GA_ID` si querés medir).
3. `npm install`
4. `npm run dev` → `http://localhost:5173`. Vite redirige `/api` al backend.

`npm run build` genera `dist/` para publicar. `npm run lint` corre oxlint.

## Rutas

**Catálogo público:** `/`, `/catalogo`, `/catalogo/:categoria`, `/producto/:slug`, `/servicios`, `/opinion/:token` (formulario de opinión).

**Panel interno:** `/admin/login`, `/admin/productos`, `/admin/categorias`, `/admin/promociones`, `/admin/portada`, `/admin/servicios`, `/admin/precios`, `/admin/opiniones`, `/admin/estadisticas`, `/admin/ajustes`.

## Cosas a saber

- **WhatsApp:** todos los botones usan `useWhatsApp().openWhatsApp(...)` (`src/context/WhatsAppContext.jsx`), que primero pregunta con qué local hablar (Centro o Yerba Buena) y después abre el chat. Los números se editan en *Ajustes* del panel.
- **Contenido fijo** (Cómo comprar, Quiénes somos, Dónde estamos, horarios, redes, mapa): `src/components/public/Sections.jsx` y `src/lib/site.js`.
- **Pendientes de contenido:** logo oficial (`src/components/Logo.jsx`), foto del local (`public/local.jpg`), texto de “Quiénes somos”, links de Instagram/Facebook y el embed del mapa en `src/lib/site.js`.
- **Producción:** definir `VITE_API_URL` con la URL del backend y configurar el hosting para que todas las rutas sirvan `index.html` (SPA).
