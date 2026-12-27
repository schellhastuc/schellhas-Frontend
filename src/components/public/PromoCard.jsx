import { Link } from 'react-router-dom';
import { Badge } from '../ui';
import { money, shortDate } from '../../lib/format';

/** Precio de una promoción libre según cómo se muestra (visible / consultar / oculto). */
export function PromoPrice({ promo, size = 'md' }) {
  const big = size === 'lg';
  if (promo.priceMode === 'OCULTO') return null;
  if (promo.priceMode === 'CONSULTAR' || promo.price == null) return <p className={big ? 'text-2xl font-bold' : 'text-lg font-bold'}>Consultar</p>;
  return <p className={big ? 'text-3xl font-bold' : 'text-lg font-bold'}>{money(promo.price)}</p>;
}

/** Tarjeta de una promoción libre (sin producto). Con `preview` no es link (vista previa del panel). */
export default function PromoCard({ promo, preview = false }) {
  const image = promo.images?.[0]?.url;
  const content = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-white">
        {image ? (
          <img src={image} alt={promo.title} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        ) : (
          <div className="grid h-full place-items-center text-xs text-neutral-400">Sin foto</div>
        )}
        <div className="absolute left-2.5 top-2.5">
          <Badge variant="brand">Promo</Badge>
        </div>
      </div>
      <div className="px-1 pb-1 pt-3">
        {promo.endsAt && <p className="mb-1 text-[11px] uppercase tracking-wider text-muted">Hasta el {shortDate(promo.endsAt)}</p>}
        <h3 className="mb-1 text-[15px] font-medium">{promo.title}</h3>
        <PromoPrice promo={promo} />
      </div>
    </>
  );
  if (preview) return <div className="card flex flex-col p-2.5">{content}</div>;
  return (
    <Link to={`/promocion/${promo.slug}`} className="group card flex flex-col p-2.5 transition hover:shadow-md">
      {content}
    </Link>
  );
}
