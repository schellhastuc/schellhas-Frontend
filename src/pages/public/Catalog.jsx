import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { usePublicCategories, usePublicProducts } from '../../api/public';
import { Empty, Select, Spinner } from '../../components/ui';
import Breadcrumbs from '../../components/public/Breadcrumbs';
import ProductCard from '../../components/public/ProductCard';

const AUDIENCE_FILTERS = [
  { value: 'MUJER', label: 'Mujer' },
  { value: 'HOMBRE', label: 'Hombre' },
  { value: 'NINOS', label: 'Niños' },
];

const SORTS = [
  { value: 'destacados', label: 'Destacados' },
  { value: 'precio-asc', label: 'Menor precio' },
  { value: 'precio-desc', label: 'Mayor precio' },
  { value: 'nuevos', label: 'Más nuevos' },
  { value: 'nombre', label: 'Nombre' },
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

  // La categoría puede venir en la URL (/catalogo/anteojos-de-sol) o como filtro múltiple (?categoria=a,b)
  const selectedCats = categorySlug ? [categorySlug, ...list(params.get('categoria')).filter((c) => c !== categorySlug)] : list(params.get('categoria'));
  const audiences = list(params.get('para'));
  const promo = params.get('promo') === '1';
  const q = params.get('q') || '';
  const sort = params.get('orden') || 'destacados';
  const page = Number(params.get('pagina')) || 1;

  const query = {
    category: selectedCats.join(',') || undefined,
    audience: audiences.join(',') || undefined,
    promo: promo ? '1' : undefined,
    q: q || undefined,
    sort,
    page,
    pageSize: 12,
  };
  const { data, isLoading, isFetching } = usePublicProducts(query);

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
          <h1 className="text-3xl font-semibold tracking-tight sm:text-[40px]">{title}</h1>
          <p className="mt-1 text-muted">{data ? `${data.total} ${data.total === 1 ? 'producto' : 'productos'}` : ' '}</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setFiltersOpen(true)} className="flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3 text-sm font-medium lg:hidden">
            <SlidersHorizontal size={16} /> Filtros
          </button>
          <span className="hidden text-sm text-ink/80 sm:inline">Ordenar por</span>
          <Select value={sort} onChange={(e) => update({ orden: e.target.value === 'destacados' ? null : e.target.value })} className="!h-10 w-40 text-sm" aria-label="Ordenar por">
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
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
          {isLoading ? (
            <Spinner />
          ) : !data?.items.length ? (
            <Empty>No encontramos productos con esos filtros.</Empty>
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
