import { Link } from 'react-router-dom';
import { Badge } from '../ui';
import { money } from '../../lib/format';

export function PriceLine({ product, size = 'md' }) {
  const big = size === 'lg';
  if (product.priceMode === 'CONSULTAR' || (product.priceMode === 'VISIBLE' && product.finalPrice == null)) {
    return <p className={big ? 'text-2xl font-bold' : 'text-lg font-bold'}>Consultar</p>;
  }
  if (product.priceMode === 'OCULTO') return null;
  return (
    <p className="flex flex-wrap items-baseline gap-x-2.5">
      <span className={big ? 'text-3xl font-bold' : 'text-lg font-bold'}>{money(product.finalPrice)}</span>
      {product.oldPrice && <span className={`text-muted line-through ${big ? 'text-lg' : 'text-sm'}`}>{money(product.oldPrice)}</span>}
    </p>
  );
}

export default function ProductCard({ product, showCategory = false, showBrand = true }) {
  const label = showCategory ? product.category?.name : showBrand ? product.brand : null;
  return (
    <Link to={`/producto/${product.slug}`} className="group card flex flex-col p-2.5 transition hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-white">
        {product.images[0] ? (
          <img src={product.images[0].url} alt={product.name} loading="lazy" className="h-full w-full object-contain p-4 transition duration-300 group-hover:scale-105" />
        ) : (
          <div className="grid h-full place-items-center text-xs text-neutral-400">Sin foto</div>
        )}
        <div className="absolute left-2.5 top-2.5 flex gap-1.5">
          {product.discount ? <Badge variant="brand">-{product.discount}%</Badge> : null}
          {!product.inStock && <Badge variant="dark">Sin stock</Badge>}
        </div>
      </div>
      <div className="px-1 pb-1 pt-3">
        {label && <p className="mb-1 text-[11px] uppercase tracking-wider text-muted">{label}</p>}
        <h3 className="mb-1 text-[15px] font-medium">{product.name}</h3>
        <PriceLine product={product} />
      </div>
    </Link>
  );
}
