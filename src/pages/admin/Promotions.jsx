import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api, errorMessage, fieldErrors, toFormData } from '../../api/client';
import { del, patch, post, useAdminList, useAdminMutation, useProductOptions } from '../../api/admin';
import {
  Badge,
  Button,
  Empty,
  ErrorBox,
  Field,
  Input,
  Segmented,
  Select,
  Spinner,
  Textarea,
  Thumb,
  Toggle,
  useConfirm,
  useSuccess,
  useToast,
} from '../../components/ui';
import Photos from '../../components/admin/PhotosField';
import PromoCard from '../../components/public/PromoCard';
import PageHeader from '../../components/admin/PageHeader';
import ProductCard from '../../components/public/ProductCard';
import { inputDate, money, shortDate } from '../../lib/format';

const PERCENTS = [10, 15, 20, 25, 30];
const today = () => inputDate(new Date());
const plusDays = (n) => inputDate(new Date(Date.now() + n * 86400000));

const emptyForm = (productId = '') => ({
  kind: 'PRODUCT',
  productId,
  type: 'PERCENT',
  value: 15,
  title: '',
  description: '',
  price: '',
  priceMode: 'VISIBLE',
  startsAt: today(),
  endsAt: plusDays(10),
  active: true,
  showOnHome: true,
});
const toNumber = (v) => Number(String(v).replace(/\./g, '').replace(',', '.')) || 0;

function PromoForm({ promo, initialProductId, onClose }) {
  const success = useSuccess();
  const confirm = useConfirm();
  const toast = useToast();
  const qc = useQueryClient();
  const { data: products = [] } = useProductOptions();
  const [form, setForm] = useState(() => emptyForm(initialProductId));
  // Estado de partida para saber si hay cambios. En una promo nueva se compara con el formulario vacío,
  // así si viene con un producto ya elegido (desde "Ponerlo en promoción") se puede guardar directo.
  const [initial, setInitial] = useState(() => emptyForm());
  // Fotos de la promoción libre: guardadas (images) y, si es nueva, en memoria hasta crearla (pending)
  const [images, setImages] = useState([]);
  const [pending, setPending] = useState([]);
  const [uploading, setUploading] = useState(false);
  useEffect(() => {
    setPending([]);
    if (promo) {
      const start = {
        ...emptyForm(),
        kind: promo.kind,
        ...(promo.kind === 'CUSTOM'
          ? { title: promo.title || '', description: promo.description || '', price: promo.price ?? '', priceMode: promo.priceMode }
          : { productId: String(promo.productId), type: promo.type, value: promo.value }),
        startsAt: inputDate(promo.startsAt),
        endsAt: inputDate(promo.endsAt),
        active: promo.active,
        showOnHome: promo.showOnHome,
      };
      setForm(start);
      setInitial(start);
      setImages(promo.images || []);
    } else {
      setForm(emptyForm(initialProductId));
      setInitial(emptyForm());
      setImages([]);
    }
  }, [promo, initialProductId]);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
  const isCustom = form.kind === 'CUSTOM';
  // "Guardar" solo aparece si hay algo para guardar (las fotos de una promo ya creada se guardan al momento)
  const dirty = pending.length > 0 || JSON.stringify(form) !== JSON.stringify(initial);
  const product = products.find((p) => String(p.id) === String(form.productId));
  const value = toNumber(form.value);
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['promotions'] });
    qc.invalidateQueries({ queryKey: ['public'] });
  };

  // De a una foto por envío (en Vercel cada envío puede pesar como máximo 4,5 MB). Devuelve la lista final.
  const uploadFiles = async (promoId, files) => {
    let list;
    for (const file of files) list = (await api.post(`/admin/promotions/${promoId}/images`, await toFormData({}, { images: file }))).data;
    return list;
  };

  const save = useAdminMutation(async () => {
    const body = isCustom
      ? { ...form, price: form.price === '' ? null : toNumber(form.price), productId: null, value: null }
      : { ...form, productId: Number(form.productId), value };
    if (promo) return patch(`/admin/promotions/${promo.id}`, body);
    const created = await post('/admin/promotions', body);
    if (isCustom && pending.length) {
      try {
        await uploadFiles(
          created.id,
          pending.map((p) => p.file),
        );
      } catch (err) {
        toast(`Promoción creada, pero falló la subida de fotos: ${errorMessage(err)}`, 'error');
      }
    }
    return created;
  }, ['promotions', 'products']);

  const addPhotos = async (files) => {
    if (!files.length) return;
    if (!promo) {
      setPending((p) => [...p, ...files.map((file) => ({ key: `p${Math.random()}`, file, preview: URL.createObjectURL(file) }))]);
      return;
    }
    setUploading(true);
    try {
      setImages(await uploadFiles(promo.id, files));
      refresh();
    } catch (e) {
      toast(errorMessage(e, 'No se pudo subir la foto'), 'error');
    } finally {
      setUploading(false);
    }
  };
  const removePhoto = async (img) => {
    if (img.pending) {
      URL.revokeObjectURL(img.pending.preview);
      setPending((p) => p.filter((x) => x.key !== img.pending.key));
      return;
    }
    if (!(await confirm({ title: '¿Borrar esta foto?', confirmText: 'Borrar', danger: true }))) return;
    try {
      await del(`/admin/promotions/${promo.id}/images/${img.saved.id}`);
      setImages((list) => list.filter((i) => i.id !== img.saved.id));
      refresh();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  const makeMain = async (img) => {
    const ids = [img.id, ...images.filter((i) => i.id !== img.id).map((i) => i.id)];
    try {
      setImages(await patch(`/admin/promotions/${promo.id}/images/order`, { ids }));
      refresh();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  const remove = useAdminMutation(() => del(`/admin/promotions/${promo.id}`), ['promotions', 'products']);
  const errs = fieldErrors(save.error);

  // Vista previa con el precio real del producto. Si no tiene precio cargado se muestra $ 0,
  // así quien carga la promo ve que falta el precio y no la sube con un valor inventado.
  const basePrice = Number(product?.price) || 0;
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
    oldPrice: basePrice || null,
    discount: discount > 0 ? discount : null,
    inStock: true,
  };

  const previewPromo = {
    title: form.title || 'Título de la promoción',
    endsAt: form.endsAt ? `${form.endsAt}T12:00:00` : null,
    priceMode: form.priceMode,
    price: form.price === '' ? null : toNumber(form.price),
    images: [...images.map((i) => ({ url: i.url })), ...pending.map((p) => ({ url: p.preview }))],
  };

  const submit = (e) => {
    e.preventDefault();
    save.mutate(undefined, {
      onSuccess: () => {
        success(promo ? '¡Promoción guardada!' : '¡Promoción creada!', 'Los cambios se guardaron correctamente.');
        onClose();
      },
    });
  };

  return (
    <form onSubmit={submit} className="card mb-6 grid gap-6 p-6 lg:grid-cols-[1fr_280px]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{promo ? 'Editar promoción' : 'Nueva promoción'}</h2>
          {promo ? (
            <Badge variant="soft">{isCustom ? 'Promoción libre' : 'De un producto'}</Badge>
          ) : (
            <Segmented
              size="sm"
              value={form.kind}
              onChange={set('kind')}
              options={[
                { value: 'PRODUCT', label: 'De un producto' },
                { value: 'CUSTOM', label: 'Promoción libre' },
              ]}
            />
          )}
        </div>
        {isCustom ? (
          <>
            <Field label="Título *" error={errs.title} htmlFor="pt">
              <Input id="pt" value={form.title} onChange={set('title')} maxLength={120} placeholder="Ej: 2x1 en lentes multifocales" />
            </Field>
            <Field label="Descripción" error={errs.description} htmlFor="pd">
              <Textarea
                id="pd"
                rows={3}
                value={form.description}
                onChange={set('description')}
                className="resize-y"
                placeholder="Condiciones, qué incluye, etc."
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={form.priceMode === 'VISIBLE' ? 'Precio *' : 'Precio'} error={errs.price} htmlFor="ppr">
                <Input id="ppr" prefix="$" inputMode="decimal" value={form.price} onChange={set('price')} placeholder="0" />
              </Field>
              <Field label="Cómo se muestra el precio">
                <Segmented
                  className="flex w-full [&>button]:flex-1 [&>button]:py-1"
                  value={form.priceMode}
                  onChange={set('priceMode')}
                  options={[
                    { value: 'VISIBLE', label: 'Visible' },
                    { value: 'OCULTO', label: 'Oculto' },
                    { value: 'CONSULTAR', label: 'Consultar' },
                  ]}
                />
              </Field>
            </div>
            <Field label="Fotos">
              <Photos images={images} pending={pending} onAdd={addPhotos} onRemove={removePhoto} onMakeMain={makeMain} uploading={uploading} />
            </Field>
          </>
        ) : (
          <>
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
            <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
              <Field label="Tipo de descuento">
                <Segmented
                  value={form.type}
                  onChange={(t) => setForm((f) => ({ ...f, type: t, value: t === 'PERCENT' ? 15 : Math.round(basePrice * 0.85) }))}
                  options={[
                    { value: 'PERCENT', label: 'Porcentaje' },
                    { value: 'FIXED', label: 'Precio fijo' },
                  ]}
                  className="w-full sm:w-auto [&>button]:flex-1"
                />
              </Field>
              <Field label={form.type === 'PERCENT' ? 'Descuento' : 'Precio con descuento'} error={errs.value}>
                {form.type === 'PERCENT' ? (
                  <div className="flex items-center gap-1.5">
                    {PERCENTS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => set('value')(p)}
                        className={`h-10 w-12 shrink-0 rounded-xl border text-sm font-semibold ${value === p ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:bg-paper'}`}
                      >
                        {p}%
                      </button>
                    ))}
                    <Input
                      value={form.value}
                      onChange={set('value')}
                      className="!h-10 !w-14 shrink-0 !px-2 text-center"
                      inputMode="decimal"
                      placeholder="Otro"
                      aria-label="Otro porcentaje"
                    />
                    <span className="text-sm text-muted">%</span>
                  </div>
                ) : (
                  <Input prefix="$" value={form.value} onChange={set('value')} inputMode="decimal" className="max-w-xs" />
                )}
              </Field>
            </div>
            {product && !product.price && <p className="text-sm text-brand">Este producto no tiene precio cargado: la promo no se va a ver.</p>}
          </>
        )}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Desde" error={errs.startsAt} htmlFor="from">
            <Input id="from" type="date" value={form.startsAt} onChange={set('startsAt')} required />
          </Field>
          <Field label="Hasta" error={errs.endsAt} htmlFor="to">
            <Input id="to" type="date" value={form.endsAt} onChange={set('endsAt')} min={form.startsAt} required />
          </Field>
        </div>
        <p className="text-xs text-muted">
          {isCustom ? 'Cuando vence, deja de mostrarse en la página.' : 'Cuando vence, el producto vuelve solo a su precio normal.'}
        </p>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">Así se ve en la página</p>
        {/* La foto de la vista previa va más baja que en la página para que el bloque ocupe menos */}
        <div className="pointer-events-none [&_.relative]:aspect-[16/9]">
          {isCustom ? <PromoCard promo={previewPromo} preview /> : <ProductCard product={previewProduct} showCategory />}
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-sm">Mostrar en “Promociones” del inicio</span>
          <Toggle checked={form.showOnHome} onChange={set('showOnHome')} label="Mostrar en el inicio" />
        </div>
        {save.isError && (
          <div className="mt-3">
            <ErrorBox>{errorMessage(save.error)}</ErrorBox>
          </div>
        )}
        <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
          {dirty && (
            <Button type="submit" size="sm" loading={save.isPending}>
              Guardar promoción
            </Button>
          )}
          <Button variant="secondary" size="sm" className={dirty ? '' : 'col-span-2'} onClick={onClose}>
            Cancelar
          </Button>
          {promo && (
            <Button
              variant="danger"
              size="sm"
              className="col-span-2"
              loading={remove.isPending}
              onClick={async () => {
                if (
                  await confirm({
                    title: '¿Borrar esta promoción?',
                    message: isCustom ? 'También se borran sus fotos.' : 'El producto vuelve a su precio normal.',
                    confirmText: 'Borrar',
                    danger: true,
                  })
                )
                  remove.mutate(undefined, { onSuccess: onClose });
              }}
            >
              Borrar promoción
            </Button>
          )}
        </div>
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
        subtitle="Descuentos sobre productos cargados o promociones libres (ej: 2x1 en multifocales)."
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
                <th className="px-4 py-3 font-medium">Promoción</th>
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
                    {p.kind === 'CUSTOM' ? (
                      <span className="flex items-center gap-3 font-medium">
                        <Thumb src={p.image} className="size-11" />
                        <span>
                          {p.title}
                          <span className="block text-xs font-normal text-muted">Promoción libre</span>
                        </span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-3 font-medium">
                        <Thumb src={p.product.image} className="size-11" /> {p.product.name}
                      </span>
                    )}
                  </td>
                  <td className="px-4">
                    {p.kind === 'CUSTOM' ? (
                      p.priceMode === 'VISIBLE' && p.price != null ? (
                        <b>{money(p.price)}</b>
                      ) : (
                        <span className="text-muted">{p.priceMode === 'OCULTO' ? 'Oculto' : 'Consultar'}</span>
                      )
                    ) : p.finalPrice != null ? (
                      <>
                        <b>{money(p.finalPrice)}</b>
                        <span className="block text-xs text-muted line-through">{money(p.price)}</span>
                      </>
                    ) : (
                      <span className="text-muted">Sin precio</span>
                    )}
                  </td>
                  <td className="px-4">
                    {p.kind === 'CUSTOM' ? <span className="text-muted">—</span> : p.discount != null && <Badge variant="soft">-{p.discount}%</Badge>}
                  </td>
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
