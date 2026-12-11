import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronUp, Clock, MapPin, Menu, Search, X } from 'lucide-react';
import Logo from '../components/Logo';
import { WhatsAppIcon } from '../components/icons';
import { useWhatsApp } from '../context/WhatsAppContext';
import { useBranches } from '../api/public';
import { BRANCH_MAPS, BRANCHES_FALLBACK, HOURS } from '../lib/site';

const NAV = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/servicios', label: 'Servicios' },
  { to: '/quienes-somos', label: 'Quiénes somos' },
  { to: '/#como-comprar', label: 'Cómo comprar' },
  { to: '/#ubicacion', label: 'Ubicación' },
];

function Header() {
  const [open, setOpen] = useState(false);
  const linkClass = ({ isActive }) => `whitespace-nowrap text-sm xl:text-[15px] font-medium transition hover:text-brand ${isActive ? 'text-ink' : 'text-ink/90'}`;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="container-page relative flex h-[72px] items-center gap-6">
        <Link to="/" aria-label="Inicio">
          <Logo className="h-10 sm:h-11" />
        </Link>
        {/* Opciones centradas en el header */}
        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-5 whitespace-nowrap lg:flex xl:gap-7">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={linkClass}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <button type="button" className="ml-auto rounded-lg p-2 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menú" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t border-line bg-white lg:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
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
  const [pinned, setPinned] = useState(false); // abierta con la flechita (para celular / teclado)
  const [hover, setHover] = useState(false);
  const expanded = pinned || hover;
  const showBar = !dismissed && pathname !== '/servicios';
  const ask = () =>
    openWhatsApp({
      message: 'Hola! No encuentro el modelo que busco en la página. ¿Me pueden ayudar?',
      origin: 'barra_ayuda',
    });

  return (
    // "sticky" (no "fixed"): acompaña el scroll pegado abajo, pero se detiene arriba del footer y no lo tapa.
    <div className="pointer-events-none sticky bottom-4 z-40 mt-10 flex items-end justify-end gap-3 px-4 [&>*]:pointer-events-auto">
      {showBar && (
        // El lugar reservado mide solo la fila del título: al abrirse, la caja crece hacia arriba
        // (sobre el contenido) y no empuja el footer.
        <div className="relative hidden h-13 w-[27rem] sm:block">
          <div
            className="absolute bottom-0 right-0 w-full rounded-2xl bg-ink p-2.5 pr-3 text-white shadow-xl"
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
          >
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setPinned(!expanded)} className="flex flex-1 items-center gap-3 text-left" aria-expanded={expanded}>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand">
                  <Search size={15} />
                </span>
                <span className="text-sm font-semibold">¿No encontrás el modelo que buscás?</span>
              </button>
              <button
                type="button"
                onClick={() => setPinned(!expanded)}
                className="rounded p-1 text-white/70 hover:text-white"
                aria-label={expanded ? 'Achicar' : 'Ver más'}
              >
                {expanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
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
            <div className={`grid transition-[grid-template-rows] duration-200 ${expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
              <div className="overflow-hidden">
                <div className="pb-1.5 pl-11 pt-2">
                  <p className="text-sm leading-relaxed text-white/75">
                    En el local tenemos más de lo que ves acá. Escribinos y te decimos si lo tenemos o podemos conseguirlo.
                  </p>
                  <button
                    type="button"
                    onClick={ask}
                    tabIndex={expanded ? 0 : -1}
                    className="mt-3 inline-flex h-9 items-center rounded-full bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-dark"
                  >
                    Consultar disponibilidad
                  </button>
                </div>
              </div>
            </div>
          </div>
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
  const { data: branches } = useBranches();
  const list = branches?.length ? branches : BRANCHES_FALLBACK;
  return (
    <footer className="mt-6 bg-ink text-white">
      {/* Tres columnas iguales dentro del 80%; cada contenido centrado vertical y horizontalmente en su columna */}
      <div className="container-page grid gap-8 py-10 text-center sm:grid-cols-3">
        <div className="flex items-center justify-center">
          <Logo light className="h-10" />
        </div>
        <div className="flex flex-col items-center justify-center">
          <h3 className="mb-3 flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-wider text-white/60">
            <MapPin size={15} /> Locales
          </h3>
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-2.5 text-sm">
            {list.map((b) => (
              <li key={b.key}>
                <b className="block font-semibold">{b.name}</b>
                {BRANCH_MAPS[b.key]?.link ? (
                  <a href={BRANCH_MAPS[b.key].link} target="_blank" rel="noreferrer" className="text-white/80 hover:text-white hover:underline">
                    {b.address}
                  </a>
                ) : (
                  <span className="text-white/80">{b.address}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col items-center justify-center">
          <h3 className="mb-3 flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-wider text-white/60">
            <Clock size={15} /> Horarios de atención
          </h3>
          <ul className="space-y-1 text-sm text-white/80">
            {HOURS.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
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
      <FloatingWhatsApp />
      <Footer />
    </div>
  );
}
