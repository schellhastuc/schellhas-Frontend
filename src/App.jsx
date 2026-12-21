import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Spinner } from './components/ui';
import { trackPageView } from './lib/analytics';
import PublicLayout from './layouts/PublicLayout';
import Home from './pages/public/Home';
import Catalog from './pages/public/Catalog';
import ProductDetail from './pages/public/ProductDetail';
import Services from './pages/public/Services';
import About from './pages/public/About';
import PromoDetail from './pages/public/PromoDetail';
import ReviewForm from './pages/public/ReviewForm';
import NotFound from './pages/public/NotFound';

// El panel se carga aparte: los visitantes del catálogo no lo descargan.
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const Login = lazy(() => import('./pages/admin/Login'));
const Products = lazy(() => import('./pages/admin/Products'));
const ProductEdit = lazy(() => import('./pages/admin/ProductEdit'));
const Categories = lazy(() => import('./pages/admin/Categories'));
const Promotions = lazy(() => import('./pages/admin/Promotions'));
const Banners = lazy(() => import('./pages/admin/Banners'));
const AdminServices = lazy(() => import('./pages/admin/Services'));
const Reviews = lazy(() => import('./pages/admin/Reviews'));
// Estadísticas en pausa hasta conectar Google Analytics: descomentar esta línea, la ruta y el ítem del menú (AdminLayout.jsx).
// const Stats = lazy(() => import('./pages/admin/Stats'));
const Settings = lazy(() => import('./pages/admin/Settings'));

function ScrollAndTrack() {
  const { pathname, search, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, search, hash]);
  useEffect(() => {
    if (!pathname.startsWith('/admin')) trackPageView(pathname + search);
  }, [pathname, search]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollAndTrack />
      <Suspense fallback={<Spinner className="min-h-screen items-center" />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="catalogo" element={<Catalog />} />
            <Route path="catalogo/:categorySlug" element={<Catalog />} />
            <Route path="promociones" element={<Navigate to="/catalogo?promo=1" replace />} />
            <Route path="producto/:slug" element={<ProductDetail />} />
            <Route path="promocion/:slug" element={<PromoDetail />} />
            <Route path="servicios" element={<Services />} />
            <Route path="quienes-somos" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="opinion/:token" element={<ReviewForm />} />

          <Route path="admin/login" element={<Login />} />
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="productos" replace />} />
            <Route path="productos" element={<Products />}>
              {/* El alta y la edición se abren como modal sobre la lista */}
              <Route path="nuevo" element={<ProductEdit />} />
              <Route path=":id" element={<ProductEdit />} />
            </Route>
            <Route path="precios" element={<Products openPriceModal />} />
            <Route path="categorias" element={<Categories />} />
            <Route path="promociones" element={<Promotions />} />
            <Route path="portada" element={<Banners />} />
            <Route path="servicios" element={<AdminServices />} />
            <Route path="opiniones" element={<Reviews />} />
            {/* <Route path="estadisticas" element={<Stats />} /> */}
            <Route path="ajustes" element={<Settings />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
