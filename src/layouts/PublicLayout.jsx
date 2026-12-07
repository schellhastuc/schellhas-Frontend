import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, Menu, Search, X } from 'lucide-react';
import Logo from '../components/Logo';
import { WhatsAppIcon } from '../components/icons';
import { useWhatsApp } from '../context/WhatsAppContext';

const NAV = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/servicios', label: 'Servicios' },
  { to: '/#quienes-somos', label: 'Quiénes somos' },
  { to: '/#como-comprar', label: 'Cómo comprar' },
  { to: '/#ubicacion', label: 'Ubicación' },
];

function SearchBox({ className = '', onDone }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const submit = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/catalogo?q=${encodeURIComponent(q.trim())}` : '/catalogo');
    onDone?.();
  };
  return (
    <form onSubmit={submit} className={`flex items-center rounded-full border border-line bg-paper pl-4 pr-1 ${className}`} role="search">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar anteojos, marcas…"
        aria-label="Buscar productos"
        className="h-10 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted"
      />
      <button type="submit" className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-white" aria-label="Buscar">
        <Search size={14} />
      </button>
    </form>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const linkClass = ({ isActive }) => `text-[15px] font-medium transition hover:text-brand ${isActive ? 'text-ink' : 'text-ink/90'}`;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="container-page flex h-[72px] items-center gap-6">
        <Link to="/" aria-label="Inicio">
          <Logo className="h-10 sm:h-11" />
        </Link>
        <nav className="ml-auto hidden items-center gap-7 lg:flex">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={linkClass}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <SearchBox className="ml-auto hidden w-56 md:flex lg:ml-6" />
        <button type="button" className="ml-auto rounded-lg p-2 lg:hidden md:ml-2" onClick={() => setOpen(!open)} aria-label="Menú" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t border-line bg-white lg:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            <SearchBox className="mb-3 md:hidden" onDone={() => setOpen(false)} />
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded-lg px-2 py-2.5 font-medium hover:bg-paper">
                {n.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

function FloatingWhatsApp() {
  const { openWhatsApp } = useWhatsApp();
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem('helpbar') === 'off');
  const [collapsed, setCollapsed] = useState(false);
  const showBar = !dismissed && pathname !== '/servicios';
  const ask = () =>
    openWhatsApp({ message: 'Hola! No encuentro el modelo que busco en la página. ¿Me pueden ayudar?', origin: 'barra_ayuda' });

  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-3">
      {showBar && (
        <div className="hidden items-center gap-3 rounded-2xl bg-ink py-2.5 pl-2.5 pr-3 text-white shadow-xl sm:flex">
          <button type="button" onClick={ask} className="flex items-center gap-3 text-left">
            <span className="grid size-8 place-items-center rounded-full bg-brand">
              <Search size={15} />
            </span>
            {!collapsed && <span className="text-sm font-semibold">¿No encontrás el modelo que buscás?</span>}
          </button>
          <button type="button" onClick={() => setCollapsed(!collapsed)} className="rounded p-1 text-white/70 hover:text-white" aria-label={collapsed ? 'Expandir' : 'Achicar'}>
            {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
          <button
            type="button"
            onClick={() => {
              sessionStorage.setItem('helpbar', 'off');
              setDismissed(true);
            }}
            className="rounded p-1 text-white/70 hover:text-white"
            aria-label="Cerrar"
          >
            <X size={14} />
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={() => openWhatsApp({ origin: 'boton_flotante' })}
        className="grid size-14 place-items-center rounded-full bg-brand text-white shadow-xl transition hover:scale-105"
        aria-label="Escribinos por WhatsApp"
      >
        <WhatsAppIcon size={26} />
      </button>
    </div>
  );
}

function Footer() {
  return (
    <footer className="mt-20 bg-ink text-white">
      <div className="container-page flex flex-col gap-4 py-10 pb-24 sm:flex-row sm:items-center sm:justify-between sm:pb-10">
        <Logo light className="h-10" />
        <p className="text-sm text-white/80">© Ópticas Schellhas · Sitio hecho por async web</p>
      </div>
    </footer>
  );
}

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
