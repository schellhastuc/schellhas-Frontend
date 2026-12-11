import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { WhatsAppIcon } from '../icons';
import { useWhatsApp } from '../../context/WhatsAppContext';

/** Convierte el destino guardado en el banner en un link o acción. */
export function bannerAction(target = 'catalogo') {
  if (target === 'ninguno') return { none: true };
  if (target === 'whatsapp') return { whatsapp: true };
  if (target === 'promociones') return { to: '/catalogo?promo=1' };
  if (target === 'servicios') return { to: '/servicios' };
  if (target.startsWith('categoria:')) return { to: `/catalogo/${target.slice(10)}` };
  if (target.startsWith('url:')) return { href: target.slice(4) };
  return { to: '/catalogo' };
}

export function HeroSlide({ banner, preview = false }) {
  const { openWhatsApp } = useWhatsApp();
  const action = bannerAction(banner.buttonTarget);
  const primaryClass = 'inline-flex h-10 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark';
  const ask = () => openWhatsApp({ origin: 'portada' });

  let primary = null;
  if (banner.buttonText && !action.none) {
    if (preview) primary = <span className={primaryClass}>{banner.buttonText}</span>;
    else if (action.whatsapp) primary = <button type="button" onClick={ask} className={primaryClass}>{banner.buttonText}</button>;
    else if (action.href) primary = <a href={action.href} className={primaryClass} target="_blank" rel="noreferrer">{banner.buttonText}</a>;
    else primary = <Link to={action.to} className={primaryClass}>{banner.buttonText}</Link>;
  }

  // Solo imagen: alto fijo (proporción 3 a 1). La imagen se adapta a ese espacio; si se sube en 1920 × 640 px
  // entra justa, si tiene otra proporción se recortan un poco los bordes. Toda la imagen es el link.
  if (banner.layout === 'IMAGE') {
    const img = banner.imageUrl ? (
      <img src={banner.imageUrl} alt={banner.title || ''} className="block aspect-[3/1] w-full object-cover" />
    ) : (
      <span className="grid aspect-[3/1] w-full place-items-center bg-paper text-sm text-neutral-400">Sin imagen</span>
    );
    const box = 'block overflow-hidden rounded-3xl border border-line bg-white';
    if (preview || action.none) return <div className={box}>{img}</div>;
    if (action.whatsapp)
      return (
        <button type="button" onClick={ask} className={`${box} w-full`} aria-label={banner.title}>
          {img}
        </button>
      );
    if (action.href)
      return (
        <a href={action.href} target="_blank" rel="noreferrer" className={box} aria-label={banner.title}>
          {img}
        </a>
      );
    return (
      <Link to={action.to} className={box} aria-label={banner.title}>
        {img}
      </Link>
    );
  }

  // Texto 35% · foto 65%, con alto fijo en computadora (3 a 1, igual que "solo imagen").
  // En celular la foto va arriba y el texto abajo. El panel limita las palabras para que el texto entre.
  return (
    <div className={`grid overflow-hidden rounded-3xl border border-line bg-white ${preview ? 'sm:aspect-[3/1] sm:grid-cols-[35fr_65fr]' : 'md:grid-cols-[35fr_65fr] lg:aspect-[3/1]'}`}>
      <div className={`order-2 flex min-h-0 flex-col justify-center overflow-hidden text-brand ${preview ? 'p-5 sm:order-1' : 'p-6 sm:p-8 md:order-1'}`}>
        {banner.kicker && <p className={`font-serif italic ${preview ? 'text-base' : 'text-lg'}`}>{banner.kicker}</p>}
        <h1 className={`mt-1 font-semibold leading-[1.1] tracking-tight ${preview ? 'text-2xl' : 'text-3xl lg:text-[32px]'}`}>{banner.title}</h1>
        {banner.text && <p className={`mt-3 text-ink/80 ${preview ? 'text-sm' : 'text-[15px]'}`}>{banner.text}</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          {primary}
          {!preview && action.whatsapp !== true && (
            <button
              type="button"
              onClick={ask}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-brand px-5 text-sm font-semibold text-brand transition hover:bg-brand-soft"
            >
              <WhatsAppIcon size={15} /> Escribinos
            </button>
          )}
        </div>
      </div>
      <div className={`order-1 bg-paper ${preview ? 'aspect-[12/5] sm:order-2 sm:aspect-auto' : 'aspect-[12/5] md:order-2 md:aspect-auto md:min-h-80 lg:min-h-0'}`}>
        {banner.imageUrl ? (
          <img src={banner.imageUrl} alt="" className="size-full object-cover" />
        ) : (
          <span className="grid size-full place-items-center text-sm text-neutral-400">Sin foto</span>
        )}
      </div>
    </div>
  );
}

export default function HeroCarousel({ banners }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = banners.length;

  // Pasan solos cada 7 segundos (se frena mientras el mouse está encima)
  useEffect(() => {
    if (count < 2 || paused) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 7000);
    return () => clearInterval(t);
  }, [count, paused, index]);

  if (!count) return null;
  const current = index % count;
  const banner = banners[current];
  const go = (step) => setIndex((current + step + count) % count);
  const arrow =
    'absolute top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-md transition hover:bg-white sm:size-11';

  return (
    <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <HeroSlide key={banner.id} banner={banner} />
      {count > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} className={`${arrow} left-3`} aria-label="Banner anterior">
            <ChevronLeft size={22} />
          </button>
          <button type="button" onClick={() => go(1)} className={`${arrow} right-3`} aria-label="Banner siguiente">
            <ChevronRight size={22} />
          </button>
        </>
      )}
    </div>
  );
}
