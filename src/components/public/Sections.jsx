// Secciones fijas del sitio (no editables desde el panel).
import { useState } from 'react';
import { Banknote, Clock, CreditCard, ExternalLink, Landmark, MapPin, MessageCircle, QrCode, Search, ShoppingBag } from 'lucide-react';
import { Stars } from '../ui';
import { decimal, timeAgo } from '../../lib/format';
import { BRANCH_MAPS, BRANCHES_FALLBACK, HOURS, SOCIAL, mapEmbedUrl } from '../../lib/site';

export function SectionHeader({ title, action, className = '' }) {
  return (
    <div className={`mb-5 flex items-end justify-between gap-4 ${className}`}>
      <h2 className="text-2xl font-semibold tracking-tight sm:text-[28px]">{title}</h2>
      {action}
    </div>
  );
}

const STEPS = [
  { icon: Search, title: 'Elegí en el catálogo', text: 'Buscá por categoría, marca o color.' },
  { icon: MessageCircle, title: 'Consultanos por WhatsApp', text: 'Te pasamos el presupuesto con tus cristales.' },
  { icon: ShoppingBag, title: 'Pagás y retirás', text: 'Pagás con el medio que prefieras y retirás en el local que te quede más cómodo.' },
];

const PAYMENTS = [
  { icon: Banknote, label: 'Efectivo' },
  { icon: Landmark, label: 'Transferencia bancaria' },
  { icon: CreditCard, label: 'Tarjeta de débito' },
  { icon: CreditCard, label: 'Tarjeta de crédito' },
  { icon: QrCode, label: 'Billeteras virtuales y QR' },
];

export function HowToBuy() {
  return (
    <section id="como-comprar" className="container-page scroll-mt-24">
      <div className="card p-6 sm:p-7">
        <h2 className="mb-5 text-2xl font-semibold tracking-tight sm:text-[28px]">Cómo comprar</h2>
        <div className="grid gap-3 sm:grid-cols-3 lg:max-w-[75%]">
          {STEPS.map((s, i) => (
            <div key={s.title} className="rounded-2xl border border-line bg-paper p-4">
              <div className="mb-3 flex items-start justify-between">
                <span className="grid size-9 place-items-center rounded-lg bg-brand-soft text-brand">
                  <s.icon size={17} />
                </span>
                <span className="font-serif text-2xl italic text-brand">{i + 1}</span>
              </div>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-ink/70">{s.text}</p>
            </div>
          ))}
        </div>
        <hr className="my-5 border-line" />
        <h3 className="mb-3 font-semibold">Métodos de pago</h3>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {PAYMENTS.map((p) => (
            <div key={p.label} className="flex items-center gap-3 rounded-xl border border-line bg-paper px-3 py-3 text-sm font-medium">
              <p.icon size={18} className="shrink-0 text-brand" />
              {p.label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const HISTORY = [
  'En 1887, Enrique Schellhas, óptico alemán de profesión, recorrió gran parte del país antes de encontrar en Rosario el lugar ideal para quedarse. El puerto y el futuro prometedor de la ciudad lo inspiraron a echar raíces acá, dando inicio a una historia que lleva más de un siglo.',
  'El primer local abrió sus puertas en San Lorenzo al 1000. Esa ubicación estratégica permitió que el proyecto creciera rápidamente y, con el tiempo, la óptica fue acompañando el movimiento del centro, cambiando de dirección pero nunca de esencia.',
  'En 1984 inauguramos un segundo local en San Juan y Balcarce, y desde entonces seguimos sumando nuevas ubicaciones, siempre con el mismo compromiso: ser parte de la vida de los rosarinos, cuidando su mirada generación tras generación.',
];

const PURPOSE = [
  'En Óptica Schellhas tenemos un propósito claro: cuidar la salud visual de cada persona y acompañar su estilo de vida, ofreciendo soluciones ópticas de última generación.',
  'Trabajamos con monturas y lentes de contacto de la más alta calidad, porque sabemos que una buena visión no solo mejora la manera en que vemos el mundo, sino también cómo nos mostramos en él.',
  'Creemos que ver bien es fundamental para disfrutar cada momento… y también para que los demás puedan ver lo mejor de nosotros.',
];

// Para usar una foto del local o del equipo: guardarla como /public/local.jpg y poner esto en true.
const HAS_LOCAL_PHOTO = false;

export function AboutUs() {
  return (
    <section id="quienes-somos" className="container-page scroll-mt-24">
      <div className="card grid overflow-hidden md:grid-cols-[40%_1fr]">
        {HAS_LOCAL_PHOTO ? (
          <img src="/local.jpg" alt="Local de Ópticas Schellhas" className="h-full min-h-64 w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex min-h-64 flex-col justify-between bg-brand p-8 text-white">
            <p className="font-serif text-xl italic">Desde</p>
            <p className="font-serif text-[88px] leading-none sm:text-[112px]">1887</p>
            <p className="max-w-xs text-sm text-white/85">Más de un siglo cuidando la mirada, generación tras generación.</p>
          </div>
        )}
        <div className="p-6 sm:p-8">
          <p className="font-serif text-xl italic text-brand">Quiénes somos</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">140 años cuidando la mirada de Tucumán</h2>
          <div className="mt-4 space-y-3 text-[15px] leading-relaxed">
            {HISTORY.map((p) => (
              <p key={p.slice(0, 20)}>{p}</p>
            ))}
          </div>
          <h3 className="mt-6 font-semibold">Nuestro propósito</h3>
          <div className="mt-2 space-y-3 text-[15px] leading-relaxed">
            {PURPOSE.map((p) => (
              <p key={p.slice(0, 20)}>{p}</p>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2.5">
            {[
              ['140', 'años de trayectoria'],
              ['2', 'locales: centro y Yerba Buena'],
              ['1 a 1', 'atención personalizada'],
            ].map(([n, t]) => (
              <div key={t} className="rounded-xl border border-line bg-paper p-3">
                <p className="text-2xl font-semibold text-brand">{n}</p>
                <p className="mt-1 text-xs text-ink/70">{t}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ReviewsSection({ reviews, summary }) {
  if (!reviews?.length) return null;
  return (
    <section className="container-page">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-[28px]">Lo que dicen nuestros clientes</h2>
        {summary?.average && (
          <div className="flex items-center gap-2">
            <span className="text-3xl font-semibold">{decimal(summary.average)}</span>
            <span>
              <Stars value={summary.average} />
              <span className="block text-xs text-muted">Promedio de {summary.count} opiniones</span>
            </span>
          </div>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {reviews.slice(0, 3).map((r) => (
          <figure key={r.id} className="card p-5">
            <Stars value={r.rating} />
            <blockquote className="mt-3 text-[15px]">“{r.text}”</blockquote>
            <figcaption className="mt-3 text-xs text-muted">
              <b className="text-ink">{r.name}</b> · {timeAgo(r.createdAt)}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Location({ branches }) {
  const list = [...(branches?.length ? branches : BRANCHES_FALLBACK)].sort((x, y) => (x.key === 'yerba-buena' ? -1 : y.key === 'yerba-buena' ? 1 : 0));
  const [selected, setSelected] = useState(null);
  const current = list.find((b) => b.key === selected) || list[0];
  const map = BRANCH_MAPS[current?.key];
  return (
    <section id="ubicacion" className="container-page scroll-mt-24">
      <div className="grid gap-6 md:grid-cols-[300px_1fr]">
        <div>
          <h2 className="mb-4 text-2xl font-semibold tracking-tight sm:text-[28px]">Dónde estamos</h2>
          <ul className="space-y-2 text-sm">
            {list.map((b) => {
              const active = b.key === current.key;
              return (
                <li key={b.key}>
                  <button
                    type="button"
                    onClick={() => setSelected(b.key)}
                    aria-pressed={active}
                    className={`flex w-full gap-3 rounded-xl p-2 text-left transition ${active ? 'bg-white ring-1 ring-line' : 'hover:bg-white/60'}`}
                  >
                    <MapPin size={18} className="mt-0.5 shrink-0 text-brand" />
                    <span>
                      <b className="block">{b.name}</b>
                      <span className="text-ink/70">{b.address}</span>
                      {BRANCH_MAPS[b.key] && active && (
                        <a
                          href={BRANCH_MAPS[b.key].link}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="mt-1 flex items-center gap-1 text-xs font-semibold text-brand"
                        >
                          Cómo llegar <ExternalLink size={12} />
                        </a>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
            <li className="flex gap-3 p-2">
              <Clock size={18} className="mt-0.5 shrink-0 text-brand" />
              <span>
                <b className="block">Horarios</b>
                {HOURS.map((h) => (
                  <span key={h} className="block text-ink/70">
                    {h}
                  </span>
                ))}
              </span>
            </li>
          </ul>
          <div className="mt-4 flex gap-4 px-2 text-sm font-medium text-brand underline underline-offset-2">
            {SOCIAL.instagram && (
              <a href={SOCIAL.instagram} target="_blank" rel="noreferrer">
                Instagram
              </a>
            )}
            {SOCIAL.facebook && (
              <a href={SOCIAL.facebook} target="_blank" rel="noreferrer">
                Facebook
              </a>
            )}
          </div>
        </div>
        <div className="min-h-80 overflow-hidden rounded-2xl bg-neutral-200">
          {map && (
            <iframe
              key={current.key}
              title={`Mapa del local ${current.name}`}
              src={mapEmbedUrl(map.query)}
              className="h-full min-h-80 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          )}
        </div>
      </div>
    </section>
  );
}
