import { useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { /* BarChart3, */ ExternalLink, Image, LayoutGrid, LogOut, Menu, Settings, Sparkles, Star, Tag, TextQuote, X } from 'lucide-react';
import { post } from '../api/client';
import { useMe } from '../api/admin';
import { Spinner } from '../components/ui';
import Logo from '../components/Logo';

const NAV = [
  { to: '/admin/productos', label: 'Productos', icon: LayoutGrid },
  { to: '/admin/categorias', label: 'Categorías', icon: TextQuote },
  { to: '/admin/promociones', label: 'Promociones', icon: Tag },
  { to: '/admin/portada', label: 'Portada', icon: Image },
  { to: '/admin/servicios', label: 'Servicios', icon: Sparkles },
  { to: '/admin/opiniones', label: 'Opiniones', icon: Star },
  // Estadísticas en pausa hasta conectar Google Analytics (ver App.jsx)
  // { to: '/admin/estadisticas', label: 'Estadísticas', icon: BarChart3 },
];

function Sidebar({ onNavigate }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const logout = async () => {
    await post('/auth/logout').catch(() => {});
    qc.clear();
    navigate('/admin/login');
  };
  const item = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${isActive ? 'bg-brand text-white font-medium' : 'text-white/75 hover:bg-white/5 hover:text-white'}`;
  return (
    <div className="flex h-full flex-col bg-ink p-3.5">
      <div className="px-2 pb-6 pt-3">
        <Logo light className="h-10" />
      </div>
      <nav className="flex flex-col gap-1">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} className={item} onClick={onNavigate}>
            <n.icon size={17} strokeWidth={1.8} /> {n.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto flex flex-col gap-1 pt-6">
        <NavLink to="/admin/ajustes" className={item} onClick={onNavigate}>
          <Settings size={17} strokeWidth={1.8} /> Ajustes
        </NavLink>
        <button type="button" onClick={logout} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/75 hover:bg-white/5 hover:text-white">
          <LogOut size={17} strokeWidth={1.8} /> Salir
        </button>
        <a href="/" target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2.5 rounded-xl border border-white/30 px-3 py-2.5 text-[13px] text-white hover:bg-white/5">
          <ExternalLink size={16} /> Ver mi página
        </a>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { data, isLoading, isError } = useMe();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  if (isLoading) return <Spinner className="min-h-screen items-center" />;
  if (isError || !data) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  return (
    <div className="min-h-screen lg:pl-52">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-52 lg:block">
        <Sidebar />
      </aside>
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between bg-ink px-4 lg:hidden">
        <Logo light className="h-8" />
        <button type="button" onClick={() => setOpen(true)} className="text-white" aria-label="Abrir menú">
          <Menu />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} role="presentation">
          <div className="relative h-full w-64" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-4 text-white" aria-label="Cerrar menú">
              <X />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
      <main className="mx-auto w-full px-4 py-6 sm:px-8 sm:py-8 lg:w-[85%] lg:px-0">
        <Outlet />
      </main>
    </div>
  );
}

