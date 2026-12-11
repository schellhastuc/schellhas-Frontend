import { useEffect, useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Plus, Search, Star } from 'lucide-react';
import { patch, useAdminList, useAdminMutation } from '../../api/admin';
import { Badge, Button, Empty, Segmented, Spinner, Thumb } from '../../components/ui';
import PageHeader from '../../components/admin/PageHeader';
import PriceUpdateModal from '../../components/admin/PriceUpdateModal';
import { money } from '../../lib/format';

function StatusBadge({ p }) {
  if (!p.visible) return <Badge variant="gray">Oculto</Badge>;
  if (!p.inStock) return <Badge variant="soft">Sin stock</Badge>;
  return <Badge>Visible</Badge>;
}

function Price({ p }) {
  if (p.priceMode === 'CONSULTAR') return <b>Consultar</b>;
  return (
    <div>
      <b>{p.price != null ? money(p.price) : '—'}</b>
      {p.priceMode === 'OCULTO' && <span className="block text-xs text-muted">Precio oculto</span>}
      {p.onPromotion && <span className="block text-xs font-medium text-brand">En promoción</span>}
    </div>
  );
}

export default function Products({ openPriceModal = false }) {
  const navigate = useNavigate();
  const [status, setStatus] = useState('todos');
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [priceOpen, setPriceOpen] = useState(openPriceModal);

  useEffect(() => setPriceOpen(openPriceModal), [openPriceModal]);
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isLoading } = useAdminList('products', '/admin/products', { status, q: q || undefined, page, pageSize: 50 });
  const featured = useAdminMutation(({ id, value }) => patch(`/admin/products/${id}`, { featured: value }), ['products']);

  const counts = data?.counts || {};
  const tabs = [
    { value: 'todos', label: `Todos (${counts.todos ?? '…'})` },
    { value: 'visibles', label: `Visibles (${counts.visibles ?? '…'})` },
    { value: 'ocultos', label: `Ocultos (${counts.ocultos ?? '…'})` },
    { value: 'sin-stock', label: `Sin stock (${counts['sin-stock'] ?? '…'})` },
  ];

  const closePrices = () => {
    setPriceOpen(false);
    if (openPriceModal) navigate('/admin/productos', { replace: true });
  };

  const star = (p) => (
    <button
      type="button"
      onClick={() => featured.mutate({ id: p.id, value: !p.featured })}
      className={`p-1 ${p.featured ? 'text-brand' : 'text-neutral-400 hover:text-ink'}`}
      aria-label={p.featured ? 'Quitar de la portada' : 'Destacar en la portada'}
      title={p.featured ? 'Quitar de la portada' : 'Destacar en la portada'}
    >
      <Star size={20} fill={p.featured ? 'currentColor' : 'none'} />
    </button>
  );

  return (
    <>
      <PageHeader
        title="Productos"
        subtitle={data ? `${counts.todos} productos cargados` : ' '}
        actions={
          <>
            <Button variant="secondary" onClick={() => setPriceOpen(true)}>
              Actualizar precios %
            </Button>
            <Button to="/admin/productos/nuevo">
              <Plus size={18} /> Nuevo producto
            </Button>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="max-w-full overflow-x-auto">
          <Segmented
            options={tabs}
            value={status}
            onChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          />
        </div>
        <label className="flex h-11 w-full items-center gap-2 rounded-xl border border-line bg-white px-3 sm:w-64">
          <Search size={16} className="text-muted" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar producto…" className="w-full bg-transparent text-sm outline-none" />
        </label>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <Spinner />
        ) : !data?.items.length ? (
          <Empty>No hay productos acá todavía.</Empty>
        ) : (
          <>
            {/* Escritorio */}
            <table className="hidden w-full text-left text-sm md:table">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Producto</th>
                  <th className="px-4 py-3 font-medium">Categoría</th>
                  <th className="px-4 py-3 font-medium">Precio</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">En portada</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-2.5">
                      <Link to={`/admin/productos/${p.id}`} className="flex items-center gap-3 font-medium hover:underline">
                        <Thumb src={p.image} className="size-12" /> {p.name}
                      </Link>
                    </td>
                    <td className="px-4 text-ink/70">{p.category?.name}</td>
                    <td className="px-4">
                      <Price p={p} />
                    </td>
                    <td className="px-4">
                      <StatusBadge p={p} />
                    </td>
                    <td className="px-4">{star(p)}</td>
                    <td className="px-4 text-right">
                      <Button variant="secondary" size="sm" to={`/admin/productos/${p.id}`}>
                        Editar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Celular */}
            <ul className="divide-y divide-line md:hidden">
              {data.items.map((p) => (
                <li key={p.id} className="flex items-center gap-3 p-3">
                  <Link to={`/admin/productos/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                    <Thumb src={p.image} className="size-14" />
                    <div className="min-w-0 text-sm">
                      <p className="truncate font-medium">{p.name}</p>
                      <p className="text-xs text-muted">{p.category?.name}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <Price p={p} />
                        <StatusBadge p={p} />
                      </div>
                    </div>
                  </Link>
                  {star(p)}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {data && data.total > data.pageSize && (
        <div className="mt-4 flex justify-center gap-2">
          <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>
            Anterior
          </Button>
          <span className="self-center text-sm text-muted">
            Página {page} de {Math.ceil(data.total / data.pageSize)}
          </span>
          <Button variant="secondary" size="sm" disabled={page * data.pageSize >= data.total} onClick={() => setPage(page + 1)}>
            Siguiente
          </Button>
        </div>
      )}

      <PriceUpdateModal open={priceOpen} onClose={closePrices} totalProducts={counts.todos} />
      <Outlet />
    </>
  );
}
