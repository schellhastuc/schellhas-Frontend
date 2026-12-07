import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { errorMessage, fieldErrors } from '../../api/client';
import { del, patch, post, useAdminList, useAdminMutation, useProductOptions } from '../../api/admin';
import { Badge, Button, Empty, ErrorBox, Field, Input, Segmented, Select, Spinner, Thumb, Toggle, useToast } from '../../components/ui';
import PageHeader from '../../components/admin/PageHeader';
import ProductCard from '../../components/public/ProductCard';
import { inputDate, money, shortDate } from '../../lib/format';

const PERCENTS = [10, 15, 20, 25, 30];
const today = () => inputDate(new Date());
const plusDays = (n) => inputDate(new Date(Date.now() + n * 86400000));

const emptyForm = (productId = '') => ({ productId, type: 'PERCENT', value: 15, startsAt: today(), endsAt: plusDays(10), active: true, showOnHome: true });

function PromoForm({ promo, initialProductId, onClose }) {
  const toast = useToast();
  const { data: products = [] } = useProductOptions();
  const [form, setForm] = useState(() => emptyForm(initialProductId));
  useEffect(() => {
    if (promo) {
      setForm({
        productId: String(promo.productId),
        type: promo.type,
        value: promo.value,
        startsAt: inputDate(promo.startsAt),
        endsAt: inputDate(promo.endsAt),
        active: promo.active,
        showOnHome: promo.showOnHome,
      });
    } else setForm(emptyForm(initialProductId));
  }, [promo, initialProductId]);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
  const product = products.find((p) => String(p.id) === String(form.productId));
  const value = Number(String(form.value).replace(/\./g, '').replace(',', '.')) || 0;

  const save = useAdminMutation(
    () => {
      const body = { ...form, productId: Number(form.productId), value };
      return promo ? patch(`/admin/promotions/${promo.id}`, body) : post('/admin/promotions', body);
    },
    ['promotions', 'products'],
  );
  const remove = useAdminMutation(() => del(`/admin/promotions/${promo.id}`), ['promotions', 'products']);
  const errs = fieldErrors(save.error);

  // Vista previa con el precio real del producto (o uno de ejemplo)
  const basePrice = product?.price || 90000;
  const final = form.type === 'PERCENT' ? Math.round(basePrice * (1 - value / 100)) : value;
  const discount = basePrice && final ? Math.round((1 - final / basePrice) * 100) : 0;
  const previewProduct = {
    id: 0,
    slug: '',
    name: product?.name || 'Producto',
    category: { name: product?.category || 'Categoría' },
    images: product?.image ? [{ id: 0, url: product.image }] : [],
    priceMode: 'VISIBLE',
    finalPrice: final,
    oldPrice: basePrice,
    discount: discount > 0 ? discount : null,
    inStock: true,
  };

  const submit = (e) => {
    e.preventDefault();
    save.mutate(undefined, {
      onSuccess: () => {
        toast(promo ? 'Promoción guardada' : 'Promoción creada');
        onClose();
      },
    });
  };

  return (
    <form onSubmit={submit} className="card mb-6 grid gap-6 p-6 lg:grid-cols-[1fr_210px]">
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">{promo ? 'Editar promoción' : 'Nueva promoción'}</h2>
        <Field label="Producto" error={errs.productId} htmlFor="pp">
          <Select id="pp" value={form.productId} onChange={set('productId')} required>
            <option value="">Elegí un producto…</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} {p.price ? `· ${money(p.price)}` : '· sin precio'}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Tipo de descuento">
          <Segmented
            value={form.type}
            onChange={(t) => setForm((f) => ({ ...f, type: t, value: t === 'PERCENT' ? 15 : Math.round(basePrice * 0.85) }))}
            options={[
              { value: 'PERCENT', label: 'Porcentaje' },
              { value: 'FIXED', label: 'Precio fijo' },
            ]}
            className="w-full max-w-xs [&>button]:flex-1"
          />
        </Field>
        <Field label={form.type === 'PERCENT' ? 'Descuento' : 'Precio con descuento'} error={errs.value}>
          {form.type === 'PERCENT' ? (
            <div className="flex flex-wrap items-center gap-2">
              {PERCENTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => set('value')(p)}
                  className={`h-10 w-14 rounded-xl border text-sm font-semibold ${value === p ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:bg-paper'}`}
                >
                  {p}%
                </button>
              ))}
              <Input value={form.value} onChange={set('value')} className="!h-10 w-20" inputMode="decimal" aria-label="Otro porcentaje" />
              <span className="text-sm text-muted">%</span>
            </div>
          ) : (
            <Input prefix="$" value={form.value} onChange={set('value')} inputMode="decimal" className="max-w-xs" />
          )}
        </Field>
        {product && !product.price && <p className="text-sm text-brand">Este producto no tiene precio cargado: la promo no se va a ver.</p>}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Desde" error={errs.startsAt} htmlFor="from">
            <Input id="from" type="date" value={form.startsAt} onChange={set('startsAt')} required />
          </Field>
          <Field label="Hasta" error={errs.endsAt} htmlFor="to">
            <Input id="to" type="date" value={form.endsAt} onChange={set('endsAt')} min={form.startsAt} required />
          </Field>
        </div>
        <p className="text-xs text-muted">Cuando vence, el producto vuelve solo a su precio normal.</p>
        <div className="flex max-w-sm items-center justify-between">
          <span className="text-[15px]">Mostrar en “Promociones” del inicio</span>
          <Toggle checked={form.showOnHome} onChange={set('showOnHome')} label="Mostrar en el inicio" />
        </div>
        {save.isError && <ErrorBox>{errorMessage(save.error)}</ErrorBox>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" loading={save.isPending}>
            Guardar promoción
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          {promo && (
            <Button
              variant="danger"
              className="ml-auto"
              loading={remove.isPending}
              onClick={() => {
                // eslint-disable-next-line no-alert
                if (window.confirm('¿Borrar esta promoción?')) remove.mutate(undefined, { onSuccess: onClose });
              }}
            >
              Borrar
            </Button>
          )}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">Así se ve en la página</p>
        <div className="pointer-events-none">
          <ProductCard product={previewProduct} showCategory />
        </div>
        {!product?.price && <p className="mt-2 text-xs text-muted">Precios de ejemplo.</p>}
      </div>
    </form>
  );
}

export default function Promotions() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const initialProductId = params.get('producto') || '';
  const [formOpen, setFormOpen] = useState(!!initialProductId);
  const [editing, setEditing] = useState(null);
  const [tab, setTab] = useState('ACTIVA');
  const { data, isLoading } = useAdminList('promotions', '/admin/promotions');
  const toggle = useAdminMutation(({ id, active }) => patch(`/admin/promotions/${id}/active`, { active }), ['promotions', 'products']);

  const items = useMemo(() => (data?.items || []).filter((p) => p.status === tab), [data, tab]);
  const counts = data?.counts || {};

  const close = () => {
    setFormOpen(false);
    setEditing(null);
    if (initialProductId) setParams({});
  };

  return (
    <>
      <PageHeader
        title="Promociones"
        subtitle="En la página se ven con el precio anterior tachado y la etiqueta de descuento."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus size={18} /> Nueva promoción
          </Button>
        }
      />
      {formOpen && <PromoForm promo={editing} initialProductId={initialProductId} onClose={close} />}

      <Segmented
        className="mb-4"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'ACTIVA', label: `Activas (${counts.ACTIVA ?? 0})` },
          { value: 'PROGRAMADA', label: `Programadas (${counts.PROGRAMADA ?? 0})` },
          { value: 'VENCIDA', label: `Vencidas (${counts.VENCIDA ?? 0})` },
        ]}
      />

      <div className="card overflow-x-auto">
        {isLoading ? (
          <Spinner />
        ) : !items.length ? (
          <Empty>No hay promociones acá.</Empty>
        ) : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Producto</th>
                <th className="px-4 py-3 font-medium">Precio</th>
                <th className="px-4 py-3 font-medium">Descuento</th>
                <th className="px-4 py-3 font-medium">Vigencia</th>
                <th className="px-4 py-3 font-medium">Activa</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-2.5">
                    <span className="flex items-center gap-3 font-medium">
                      <Thumb src={p.product.image} className="size-11" /> {p.product.name}
                    </span>
                  </td>
                  <td className="px-4">
                    {p.finalPrice != null ? (
                      <>
                        <b>{money(p.finalPrice)}</b>
                        <span className="block text-xs text-muted line-through">{money(p.price)}</span>
                      </>
                    ) : (
                      <span className="text-muted">Sin precio</span>
                    )}
                  </td>
                  <td className="px-4">{p.discount != null && <Badge variant="soft">-{p.discount}%</Badge>}</td>
                  <td className="px-4">
                    {shortDate(p.startsAt)} al {shortDate(p.endsAt)}
                    <span className="block text-xs text-muted">
                      {p.status === 'ACTIVA' && `Vence en ${p.daysLeft} ${p.daysLeft === 1 ? 'día' : 'días'}`}
                      {p.status === 'PROGRAMADA' && 'Todavía no empezó'}
                      {p.status === 'VENCIDA' && 'Vencida'}
                    </span>
                  </td>
                  <td className="px-4">
                    <Toggle
                      checked={p.active}
                      onChange={(v) => toggle.mutate({ id: p.id, active: v }, { onError: (e) => toast(errorMessage(e), 'error') })}
                      label="Activa"
                    />
                  </td>
                  <td className="px-4 text-right">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditing(p);
                        setFormOpen(true);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      Editar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
