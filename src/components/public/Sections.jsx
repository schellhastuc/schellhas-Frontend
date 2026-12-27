// Secciones fijas del sitio (no editables desde el panel).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Banknote, ChevronDown, Clock, CreditCard, ExternalLink, Glasses, Landmark, MapPin, MessageCircle, Package } from 'lucide-react';
import { Stars } from '../ui';
import { decimal, timeAgo } from '../../lib/format';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '../icons';
import { useWhatsApp } from '../../context/WhatsAppContext';
import { BRANCHES_FALLBACK, HOURS, SOCIAL, branchMapQuery, branchMapsLink, mapEmbedUrl } from '../../lib/site';

export function SectionHeader({ title, action, className = '' }) {
  return (
    <div className={`mb-5 flex items-end justify-between gap-4 ${className}`}>
      <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
      {action}
    </div>
  );
}

const STEPS = [
  { icon: Glasses, title: 'Elegí en el catálogo', text: 'Explorá nuestro catálogo y encontrá lo que buscás. En el local tenemos más de lo que ves acá.' },
  { icon: MessageCircle, title: 'Consultanos por WhatsApp', text: 'Recibí asesoramiento. Te pasamos el presupuesto de lo que necesitás.', whatsapp: true },
  { icon: CreditCard, title: 'Confirmá tu compra', text: 'Elegí la forma de pago que más te convenga.' },
  { icon: Package, title: 'Recibí tu compra', text: 'Retirá tu compra de nuestros locales o coordinamos el envío a domicilio.' },
];

const PAYMENTS = [
  { icon: Banknote, label: 'Efectivo' },
  { icon: Landmark, label: 'Transferencia' },
  { icon: CreditCard, label: 'Tarjeta de débito' },
  { icon: CreditCard, label: 'Tarjeta de crédito' },
];

export function HowToBuy() {
  const { openWhatsApp } = useWhatsApp();
  return (
    <section id="como-comprar" className="container-page scroll-mt-24">
      <div className="card p-6 sm:p-7">
        <h2 className="mb-5 text-xl font-semibold tracking-tight sm:text-2xl">Cómo comprar</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s.title} className="flex flex-col rounded-2xl border border-line bg-paper p-4">
              <div className="mb-3 flex items-start justify-between">
                <span className="font-serif text-2xl italic text-brand">{i + 1}</span>
                <span className="grid size-9 place-items-center rounded-lg bg-brand-soft text-brand">
                  <s.icon size={17} />
                </span>
              </div>
              <h3 className="font-semibold leading-snug">{s.title}</h3>
              {s.text && <p className="mt-2 text-sm text-ink/70">{s.text}</p>}
              {s.whatsapp && (
                <button
                  type="button"
                  onClick={() => openWhatsApp({ message: 'Hola! Quiero hacer una consulta.', origin: 'como_comprar' })}
                  className="mt-3 inline-flex h-9 items-center justify-center gap-2 self-start rounded-full bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-dark"
                >
                  <WhatsAppIcon size={15} /> WhatsApp
                </button>
              )}
            </div>
          ))}
        </div>
        <hr className="my-5 border-line" />
        <h3 className="mb-3 font-semibold">Métodos de pago</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:[&>*]:flex-auto">
          {PAYMENTS.map((p) => (
            <div key={p.label} className="flex items-center gap-2 rounded-lg border lg:whitespace-nowrap border-line bg-paper px-3 py-3 text-sm font-medium">
              <p.icon size={16} className="shrink-0 text-brand" />
              {p.label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  {
    q: '¿Necesito receta para comprar anteojos graduados?',
    a: 'Sí. Necesitamos tu prescripción oftalmológica para confeccionar tus cristales correctamente.',
  },
  {
    q: '¿Puedo enviar mi receta por WhatsApp?',
    a: 'Sí, podés enviarnos una fotografía legible para solicitar asesoramiento y presupuesto.',
  },
  {
    q: '¿Qué diferencia hay entre multifocales y ocupacionales?',
    a: 'Los multifocales permiten ver en todas las distancias (lejos, intermedia y cerca) sin saltos de graduación, y los ocupacionales están diseñados para ver a distancias de cerca e intermedia.',
  },
  {
    q: '¿Puedo cambiar los cristales conservando mi armazón?',
    a: 'Podemos evaluar el estado de tu armazón y determinar si es adecuado para ello.',
  },
  {
    q: '¿Trabajan con obras sociales?',
    a: 'Sí. Consultanos por tu cobertura y los requisitos de tu plan.',
  },
  {
    q: '¿Realizan reparaciones?',
    a: 'Sí. Evaluamos el estado de tus anteojos para ofrecerte las alternativas disponibles.',
  },
  {
    q: '¿Realizan envíos?',
    a: 'Sí. Consultanos costos y tiempos de entrega.',
  },
  {
    q: '¿Cuánto demoran mis anteojos recetados?',
    a: 'El plazo depende del tipo de cristal y de los tratamientos seleccionados. Te informamos al confirmar el pedido.',
  },
  {
    q: '¿Puedo pagar en cuotas?',
    a: 'Consultá tarjetas y promociones vigentes.',
  },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card overflow-hidden">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
        <span className="font-semibold">{q}</span>
        <ChevronDown size={18} className={`shrink-0 text-brand transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`grid transition-[grid-template-rows] duration-200 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <p className="px-5 pb-4 text-[15px] leading-relaxed text-ink/75">{a}</p>
        </div>
      </div>
    </div>
  );
}

/** Preguntas frecuentes: cada pregunta es una tarjeta que se despliega al tocarla. */
export function Faq() {
  return (
    <section id="preguntas-frecuentes" className="container-page scroll-mt-24">
      <SectionHeader title="Preguntas frecuentes" />
      <div className="grid items-start gap-3 lg:grid-cols-2">
        {FAQS.map((f) => (
          <FaqItem key={f.q} q={f.q} a={f.a} />
        ))}
      </div>
    </section>
  );
}

// Texto de la página "Quiénes somos", en dos bloques (cada uno con una foto al costado).
const HISTORY = [
  'En 2005 dejamos el Chaco para iniciar un nuevo camino en Tucumán, llevando con nosotros una convicción que sigue guiando nuestro trabajo: cada persona merece una atención cercana, profesional y personalizada.',
  'En Óptica Schellhas creemos en la importancia de escuchar, comprender y dedicar a cada paciente el tiempo que necesita, brindándole soluciones ópticas que contribuyan verdaderamente a mejorar su calidad de vida.',
  'Nos capacitamos permanentemente e incorporamos los avances tecnológicos en salud visual, ofreciendo soluciones especializadas en lentes multifocales, ocupacionales y lentes para el control de la miopía, junto con una cuidada selección de armazones de reconocidas marcas, respaldados por su calidad y garantía.',
  'Desde hace 21 años acompañamos a las familias tucumanas desde nuestras sucursales en San Miguel de Tucumán y Yerba Buena, construyendo vínculos de confianza a través de la cordialidad, la empatía, el asesoramiento profesional y nuestro compromiso con la excelencia.',
];

const PURPOSE = [
  'Somos parte de un legado que comenzó en Rosario en 1887, cuando el óptico alemán Enrique Schellhas abrió las puertas de su primer establecimiento, dando origen a una tradición óptica que hoy continúa presente en distintas ciudades del país.',
  'Honramos nuestra historia mirando hacia el futuro, convencidos de que la innovación y la calidez humana deben ir siempre de la mano.',
  'Porque ver bien es mucho más que tener una buena visión: es descubrir los detalles, disfrutar de cada momento y vivir plenamente.',
];

// Para usar una foto del local o del equipo: guardarla como /public/local.jpg y poner esto en true.
const HAS_LOCAL_PHOTO = true;

const ABOUT_STATS = [
  ['140', 'Años de trayectoria'],
  ['2', 'Locales en Tucumán: San Miguel de Tucumán y Yerba Buena.'],
  ['1 a 1', 'Atención personalizada'],
];

/** Foto de "Quiénes somos": la del local si existe; si no, la que se pase (ej. la de la portada); si no, el panel "Desde 1887". */
function AboutPhoto({ fallbackUrl, className = '' }) {
  const src = HAS_LOCAL_PHOTO ? '/local.jpg' : fallbackUrl;
  if (src) return <img src={src} alt="Frente del local de Ópticas Schellhas" className={`size-full object-cover ${className}`} loading="lazy" />;
  return (
    <div className={`flex size-full flex-col justify-between bg-brand p-8 text-white ${className}`}>
      <p className="font-serif text-xl italic">Desde</p>
      <p className="font-serif text-[88px] leading-none sm:text-[112px]">1887</p>
      <p className="max-w-xs text-sm text-white/85">Más de un siglo cuidando la mirada, generación tras generación.</p>
    </div>
  );
}

function AboutStats() {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {ABOUT_STATS.map(([n, t]) => (
        <div key={t} className="rounded-xl border border-line bg-paper p-3">
          <p className="text-2xl font-semibold text-brand">{n}</p>
          <p className="mt-1 text-xs text-ink/70">{t}</p>
        </div>
      ))}
    </div>
  );
}

/** Resumen de "Quiénes somos" para el inicio. La historia completa está en /quienes-somos. */
export function AboutSummary({ photoUrl }) {
  return (
    <section className="container-page">
      <div className="card grid gap-6 p-4 sm:p-5 md:grid-cols-[46%_1fr] md:gap-8">
        <div className="aspect-[16/10] overflow-hidden rounded-xl md:aspect-auto md:min-h-72">
          <AboutPhoto fallbackUrl={photoUrl} className="object-top" />
        </div>
        <div className="flex flex-col justify-center pb-2 md:py-2 md:pr-3">
          <p className="font-serif text-lg italic text-brand">Quiénes somos</p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">Nuestra historia, nuestro compromiso.</h2>
          <p className="mt-3 text-[15px] leading-relaxed">
            Desde hace 21 años acompañamos a las familias tucumanas con una atención cercana, profesional y personalizada. Somos parte de un legado que comenzó
            en Rosario en 1887, cuando el óptico alemán Enrique Schellhas abrió su primer establecimiento.
          </p>
          <div className="mt-5">
            <AboutStats />
          </div>
          <Link to="/quienes-somos" className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-brand hover:underline">
            Conocé nuestra historia <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Contenido completo de la página "Quiénes somos". */
export function AboutFull() {
  return (
    <div className="space-y-6">
      {/* Bloque 1: texto 60% · foto 40% (public/local-centro.jpg) */}
      <section className="card grid overflow-hidden md:grid-cols-[60%_40%]">
        <div className="flex flex-col justify-center p-6 sm:p-8">
          <div className="space-y-3 text-[15px] leading-relaxed">
            {HISTORY.map((p) => (
              <p key={p.slice(0, 20)}>{p}</p>
            ))}
          </div>
        </div>
        <div className="order-first min-h-64 md:order-none">
          <img src="/local-centro.jpg" alt="Local de Ópticas Schellhas en San Miguel de Tucumán" className="size-full object-cover object-top" />
        </div>
      </section>

      {/* Bloque 2: foto 40% (public/local-yerba-buena.jpg) · texto 60% */}
      <section className="card grid overflow-hidden md:grid-cols-[40%_60%]">
        <div className="min-h-64">
          <img src="/local-yerba-buena.jpg" alt="Local de Ópticas Schellhas en Yerba Buena" className="size-full object-cover" loading="lazy" />
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-8">
          <div className="space-y-3 text-[15px] leading-relaxed">
            {PURPOSE.map((p) => (
              <p key={p.slice(0, 20)}>{p}</p>
            ))}
          </div>
          <p className="mt-4 font-serif text-lg italic text-brand">Óptica Schellhas. Enfocados en tu calidad de vida.</p>
          <div className="mt-6">
            <AboutStats />
          </div>
        </div>
      </section>
    </div>
  );
}

export function ReviewsSection({ reviews, summary }) {
  if (!reviews?.length) return null;
  return (
    <section className="container-page">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Lo que dicen nuestros clientes</h2>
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
  return (
    <section id="ubicacion" className="container-page scroll-mt-24">
      <div className="grid gap-6 md:grid-cols-[300px_1fr]">
        <div>
          <h2 className="mb-4 text-xl font-semibold tracking-tight sm:text-2xl">Dónde estamos</h2>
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
                      {active && (
                        <a
                          href={branchMapsLink(b)}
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
          <div className="mt-4 flex gap-2 px-2">
            {SOCIAL.instagram && (
              <a href={SOCIAL.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram" className="grid size-10 place-items-center rounded-full bg-brand-soft text-brand transition hover:bg-brand hover:text-white">
                <InstagramIcon size={20} />
              </a>
            )}
            {SOCIAL.facebook && (
              <a href={SOCIAL.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" title="Facebook" className="grid size-10 place-items-center rounded-full bg-brand-soft text-brand transition hover:bg-brand hover:text-white">
                <FacebookIcon size={20} />
              </a>
            )}
          </div>
        </div>
        <div className="min-h-80 overflow-hidden rounded-2xl bg-neutral-200">
          {current && (
            <iframe
              key={current.key}
              title={`Mapa del local ${current.name}`}
              src={mapEmbedUrl(branchMapQuery(current))}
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
