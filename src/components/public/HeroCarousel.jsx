import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../ui';
import { WhatsAppIcon } from '../icons';
import { useWhatsApp } from '../../context/WhatsAppContext';

/** Convierte el destino guardado en el banner en un link o acción. */
export function bannerAction(target = 'catalogo') {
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
  const primaryClass = 'inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-semibold text-ink hover:bg-paper sm:h-11';
  const ask = () => openWhatsApp({ origin: 'portada' });

  let primary = null;
  if (banner.buttonText) {
    if (preview) primary = <span className={primaryClass}>{banner.buttonText}</span>;
    else if (action.whatsapp) primary = <button type="button" onClick={ask} className={primaryClass}>{banner.buttonText}</button>;
    else if (action.href) primary = <a href={action.href} className={primaryClass} target="_blank" rel="noreferrer">{banner.buttonText}</a>;
    else primary = <Link to={action.to} className={primaryClass}>{banner.buttonText}</Link>;
  }

  return (
    <div className="grid overflow-hidden rounded-3xl border border-line bg-white md:grid-cols-2">
      <div className={`flex flex-col justify-center bg-brand text-white ${preview ? 'p-6' : 'p-7 sm:p-10'}`}>
        {banner.kicker && <p className={`font-serif italic ${preview ? 'text-base' : 'text-lg sm:text-xl'}`}>{banner.kicker}</p>}
        <h1 className={`mt-1 font-semibold leading-[1.08] tracking-tight ${preview ? 'text-2xl' : 'text-3xl sm:text-[42px]'}`}>{banner.title}</h1>
        {banner.text && <p className={`mt-4 max-w-md ${preview ? 'text-sm' : 'text-[15px] sm:text-base'}`}>{banner.text}</p>}
        <div className="mt-6 flex flex-wrap gap-2">
          {primary}
          {!preview && action.whatsapp !== true && (
            <Button variant="dark" pill onClick={ask} className="sm:h-11">
              <WhatsAppIcon size={15} /> Escribinos
            </Button>
          )}
        </div>
      </div>
      <div className={`grid place-items-center bg-white ${preview ? 'min-h-48' : 'min-h-56 sm:min-h-80'}`}>
        {banner.imageUrl ? (
          <img src={banner.imageUrl} alt="" className="h-full max-h-96 w-full object-contain p-6" />
        ) : (
          <span className="text-sm text-neutral-400">Sin foto</span>
        )}
      </div>
    </div>
  );
}

export default function HeroCarousel({ banners }) {
  const [index, setIndex] = useState(0);
  const count = banners.length;

  useEffect(() => {
    if (count < 2) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 7000);
    return () => clearInterval(t);
  }, [count]);

  if (!count) return null;
  const banner = banners[index % count];
  return (
    <div>
      <HeroSlide key={banner.id} banner={banner} />
      {count > 1 && (
        <div className="mt-3 flex justify-center gap-2">
          {banners.map((b, i) => (
            <button
              key={b.id}
              type="button"
              aria-label={`Ver banner ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${i === index % count ? 'w-6 bg-brand' : 'w-2 bg-neutral-300'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
