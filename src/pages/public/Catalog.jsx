import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { usePublicBrands, usePublicCategories, usePublicProducts, usePublicPromotions } from '../../api/public';
import { Empty, Spinner } from '../../components/ui';
import Breadcrumbs from '../../components/public/Breadcrumbs';
import ProductCard from '../../components/public/ProductCard';
import PromoCard from '../../components/public/PromoCard';

const AUDIENCE_FILTERS = [
  { value: 'MUJER', label: 'Mujer' },
  { value: 'HOMBRE', label: 'Hombre' },
  { value: 'NINOS', label: 'Niños' },
];

const list = (v) => (v ? v.split(',').filter(Boolean) : []);
const toggleIn = (arr, v) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

function Check({ checked, onChange, children }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1 text-[15px]">
      <input type="checkbox" checked={checked} onChange={onChange} className="size-4 accent-brand" />
      {children}
    </label>
  );
}

export default function Catalog() {
  const { categorySlug } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { data: categories = [] } = usePublicCategories();
  const { data: brands = [] } = usePublicBrands();

  // La categoría puede venir en la URL (/catalogo/anteojos-de-sol) o como filtro múltiple (?categoria=a,b)
  const selectedCats = categorySlug ? [categorySlug, ...list(params.get('categoria')).filter((c) => c !== categorySlug)] : list(params.get('categoria'));
  const audiences = list(params.get('para'));
  const selectedBrands = list(params.get('marca'));
  const promo = params.get('promo') === '1';
  const q = params.get('q') || '';
  const page = Number(params.get('pagina')) || 1;

  const query = {
    category: selectedCats.join(',') || undefined,
    audience: audiences.join(',') || undefined,
    brand: selectedBrands.join(',') || undefined,
    promo: promo ? '1' : undefined,
    q: q || undefined,
    sort: 'destacados', // primero los destacados, después los más nuevos
    page,
    pageSize: 12,
  };
  const { data, isLoading, isFetching } = usePublicProducts(query);
  // En "Solo en promoción" también se muestran las promociones libres (si no hay otros filtros aplicados)
  const { data: customPromos = [] } = usePublicPromotions();
  const showCustomPromos = promo && !q && !selectedCats.length && !selectedBrands.length && !audiences.length && page === 1 && customPromos.length > 0;

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => {
      if (v == null || v === '' || (Array.isArray(v) && !v.length) || v === false) next.delete(k);
      else next.set(k, Array.isArray(v) ? v.join(',') : v === true ? '1' : String(v));
    });
    if (!('pagina' in changes)) next.delete('pagina');
    setParams(next);
  };

  const setCategories = (cats) => {
    // Una sola categoría → URL linda; varias → query string
    const next = new URLSearchParams(params);
    next.delete('categoria');
    next.delete('pagina');
    if (cats.length > 1) next.set('categoria', cats.join(','));
    const qs = next.toString();
    navigate(`/catalogo${cats.length === 1 ? `/${cats[0]}` : ''}${qs ? `?${qs}` : ''}`);
  };

  // Buscador (por nombre de producto o marca): actualiza la URL al dejar de escribir
  const [search, setSearch] = useState(q);
  useEffect(() => setSearch(q), [q]);
  useEffect(() => {
    if (search.trim() === q) return undefined;
    const t = setTimeout(() => update({ q: search.trim() }), 350);
    return () => clearTimeout(t);
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentCat = selectedCats.length === 1 ? categories.find((c) => c.slug === selectedCats[0]) : null;
  const title = q ? `Resultados para “${q}”` : promo && !currentCat ? 'Promociones' : currentCat?.name || 'Catálogo';

  const filters = (
    <div className="card space-y-6 p-5">
      <div>
        <h3 className="mb-2 font-semibold">Categoría</h3>
        {categories.map((c) => (
          <Check key={c.id} checked={selectedCats.includes(c.slug)} onChange={() => setCategories(toggleIn(selectedCats, c.slug))}>
            {c.name}
          </Check>
        ))}
      </div>
      {brands.length > 0 && (
        <div>
          <h3 className="mb-2 font-semibold">Marca</h3>
          <div className="max-h-56 overflow-y-auto">
            {brands.map((b) => (
              <Check key={b} checked={selectedBrands.includes(b)} onChange={() => update({ marca: toggleIn(selectedBrands, b) })}>
                {b}
              </Check>
            ))}
          </div>
        </div>
      )}
      <div>
        <h3 className="mb-2 font-semibold">Para</h3>
        {AUDIENCE_FILTERS.map((a) => (
          <Check key={a.value} checked={audiences.includes(a.value)} onChange={() => update({ para: toggleIn(audiences, a.value) })}>
            {a.label}
          </Check>
        ))}
      </div>
      <Check checked={promo} onChange={() => update({ promo: !promo })}>
        Solo en promoción
      </Check>
    </div>
  );

  return (
    <div className="container-page pt-6">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Catálogo', to: currentCat ? '/catalogo' : undefined }, ...(currentCat ? [{ label: currentCat.name }] : [])]} />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-[26px]">{title}</h1>
          <p className="mt-1 text-sm text-muted">{data ? `${data.total} ${data.total === 1 ? 'producto' : 'productos'}` : ' '}</p>
        </div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <label className="flex h-10 flex-1 items-center gap-2 rounded-full border border-line bg-white px-4 sm:w-72 sm:flex-none">
            <Search size={16} className="shrink-0 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por producto o marca…"
              aria-label="Buscar por producto o marca"
              className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted"
            />
          </label>
          <button type="button" onClick={() => setFiltersOpen(true)} className="flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3 text-sm font-medium lg:hidden">
            <SlidersHorizontal size={16} /> Filtros
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[245px_1fr]">
        <aside className="hidden lg:block">{filters}</aside>

        {filtersOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={() => setFiltersOpen(false)} role="presentation">
            <div className="absolute inset-y-0 left-0 w-80 max-w-[85%] overflow-y-auto bg-paper p-4" onClick={(e) => e.stopPropagation()}>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Filtros</h2>
                <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Cerrar filtros">
                  <X />
                </button>
              </div>
              {filters}
            </div>
          </div>
        )}

        <div className={isFetching && !isLoading ? 'opacity-60 transition' : ''}>
          {showCustomPromos && (
            <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
              {customPromos.map((p) => (
                <PromoCard key={p.id} promo={p} />
              ))}
            </div>
          )}
          {isLoading ? (
            <Spinner />
          ) : !data?.items.length ? (
            showCustomPromos ? null : <Empty>No encontramos productos con esos filtros.</Empty>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
              {data.items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {data?.pages > 1 && (
            <nav className="mt-10 flex justify-center gap-2" aria-label="Páginas">
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => update({ pagina: n === 1 ? null : n })}
                  className={`size-9 rounded-lg border text-sm font-medium ${n === page ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:bg-paper'}`}
                  aria-current={n === page ? 'page' : undefined}
                >
                  {n}
                </button>
              ))}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
