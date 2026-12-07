import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, Loader2, Plus, Tag, Trash2 } from 'lucide-react';
import { api, errorMessage, fieldErrors, toFormData } from '../../api/client';
import { del, get, patch, post, useCategories } from '../../api/admin';
import { Button, ErrorBox, Field, Input, Segmented, Select, Spinner, Textarea, Toggle, useToast } from '../../components/ui';
import { AUDIENCES } from '../../lib/format';

const EMPTY = {
  name: '',
  categoryId: '',
  brand: '',
  audience: '',
  price: '',
  priceMode: 'VISIBLE',
  description: '',
  inStock: true,
  visible: true,
  featured: false,
};

function ToggleRow({ label, hint, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5">
      <div>
        <p className="text-[15px]">{label}</p>
        {hint && <p className="text-xs text-muted">{hint}</p>}
      </div>
      <Toggle checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

/** Fotos del producto. Si el producto es nuevo, se guardan en memoria y se suben al crear. */
function Photos({ images, pending, onAdd, onRemove, onMakeMain, uploading }) {
  const input = useRef(null);
  const all = [...images.map((i) => ({ key: `s${i.id}`, url: i.url, saved: i })), ...pending.map((p) => ({ key: p.key, url: p.preview, pending: p }))];
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {all.map((img, idx) => (
          <div key={img.key} className="group relative size-28 overflow-hidden rounded-2xl border border-line bg-white sm:size-32">
            <img src={img.url} alt="" className="h-full w-full object-contain p-2" />
            {idx === 0 && <span className="absolute bottom-2 left-2 rounded-md bg-ink px-2 py-0.5 text-xs font-medium text-white">Principal</span>}
            <div className="absolute inset-x-1 top-1 flex justify-end gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
              {idx > 0 && img.saved && (
                <button type="button" onClick={() => onMakeMain(img.saved)} className="rounded-md bg-white/95 px-1.5 py-0.5 text-[11px] font-medium shadow">
                  Principal
                </button>
              )}
              <button type="button" onClick={() => onRemove(img)} className="rounded-md bg-white/95 p-1 text-brand shadow" aria-label="Borrar foto">
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={uploading}
          className="grid size-28 place-items-center rounded-2xl border-2 border-dashed border-neutral-400 text-neutral-500 hover:border-ink hover:text-ink sm:size-32"
          aria-label="Agregar fotos"
        >
          {uploading ? <Loader2 className="animate-spin" /> : <Plus size={28} />}
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          onAdd([...(e.target.files || [])]);
          e.target.value = '';
        }}
      />
      <p className="mt-2 text-sm text-muted">Sacá la foto con el celular: se achica sola.</p>
    </div>
  );
}

export default function ProductEdit() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const { data: categories = [] } = useCategories();
  const product = useQuery({ queryKey: ['products', 'detail', id], queryFn: () => get(`/admin/products/${id}`), enabled: !isNew });

  const [form, setForm] = useState(EMPTY);
  const [images, setImages] = useState([]);
  const [pending, setPending] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (product.data) {
      const p = product.data;
      setForm({
        name: p.name,
        categoryId: String(p.categoryId),
        brand: p.brand || '',
        audience: p.audience || '',
        price: p.price ?? '',
        priceMode: p.priceMode,
        description: p.description || '',
        inStock: p.inStock,
        visible: p.visible,
        featured: p.featured,
      });
      setImages(p.images);
    }
  }, [product.data]);

  useEffect(() => {
    if (isNew && !form.categoryId && categories[0]) setForm((f) => ({ ...f, categoryId: String(categories[0].id) }));
  }, [isNew, categories, form.categoryId]);

  // Libera las previsualizaciones locales
  useEffect(() => () => pending.forEach((p) => URL.revokeObjectURL(p.preview)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
  const errs = fieldErrors(error);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['products'] });
    qc.invalidateQueries({ queryKey: ['public'] });
  };

  const uploadFiles = async (productId, files) => {
    const res = await api.post(`/admin/products/${productId}/images`, toFormData({}, { images: files }));
    return res.data;
  };

  const addPhotos = async (files) => {
    if (!files.length) return;
    if (isNew) {
      setPending((p) => [...p, ...files.map((file) => ({ key: `p${Math.random()}`, file, preview: URL.createObjectURL(file) }))]);
      return;
    }
    setUploading(true);
    try {
      setImages(await uploadFiles(id, files));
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
    // eslint-disable-next-line no-alert
    if (!window.confirm('¿Borrar esta foto?')) return;
    try {
      await del(`/admin/products/${id}/images/${img.saved.id}`);
      setImages((list) => list.filter((i) => i.id !== img.saved.id));
      refresh();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  const makeMain = async (img) => {
    const ids = [img.id, ...images.filter((i) => i.id !== img.id).map((i) => i.id)];
    try {
      setImages(await patch(`/admin/products/${id}/images/order`, { ids }));
      refresh();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  const save = async (e) => {
    e?.preventDefault();
    setSaving(true);
    setError(null);
    const body = {
      ...form,
      categoryId: Number(form.categoryId),
      price: form.price === '' ? null : Number(String(form.price).replace(/\./g, '').replace(',', '.')),
      audience: form.audience || null,
    };
    try {
      if (isNew) {
        const created = await post('/admin/products', body);
        if (pending.length) {
          try {
            await uploadFiles(created.id, pending.map((p) => p.file));
          } catch (err) {
            toast(`Producto creado, pero falló la subida de fotos: ${errorMessage(err)}`, 'error');
          }
        }
        refresh();
        toast('Producto creado');
        navigate(`/admin/productos/${created.id}`, { replace: true });
      } else {
        await patch(`/admin/products/${id}`, body);
        refresh();
        toast('Cambios guardados');
      }
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    // eslint-disable-next-line no-alert
    if (!window.confirm(`¿Borrar "${form.name}"? También se borran sus fotos y promociones.`)) return;
    try {
      await del(`/admin/products/${id}`);
      refresh();
      toast('Producto borrado');
      navigate('/admin/productos');
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };

  if (!isNew && product.isLoading) return <Spinner />;
  if (!isNew && product.isError) return <ErrorBox>{errorMessage(product.error, 'No se encontró el producto')}</ErrorBox>;

  return (
    <form onSubmit={save} className="mx-auto max-w-2xl pb-28">
      <div className="mb-6 flex items-center gap-3">
        <Link to="/admin/productos" className="rounded-full p-1 hover:bg-black/5" aria-label="Volver">
          <ChevronLeft size={26} />
        </Link>
        <h1 className="text-[26px] font-bold tracking-tight">{isNew ? 'Nuevo producto' : 'Editar producto'}</h1>
      </div>

      <div className="space-y-6">
        <section>
          <h2 className="mb-2 text-lg font-semibold">Fotos</h2>
          <Photos images={images} pending={pending} onAdd={addPhotos} onRemove={removePhoto} onMakeMain={makeMain} uploading={uploading} />
        </section>

        <Field label="Nombre" error={errs.name} htmlFor="name">
          <Input id="name" value={form.name} onChange={set('name')} required maxLength={120} className="!h-13 text-base" />
        </Field>

        <Field label="Categoría" error={errs.categoryId} htmlFor="cat">
          <Select id="cat" value={form.categoryId} onChange={set('categoryId')} required className="!h-13 text-base">
            {categories.length === 0 && <option value="">Primero creá una categoría</option>}
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Marca" hint="Opcional" htmlFor="brand">
            <Input id="brand" value={form.brand} onChange={set('brand')} maxLength={80} />
          </Field>
          <Field label="Para" hint="Filtro del catálogo" htmlFor="aud">
            <Select id="aud" value={form.audience} onChange={set('audience')}>
              <option value="">—</option>
              {AUDIENCES.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Precio" error={errs.price} htmlFor="price">
          <Input id="price" prefix="$" inputMode="decimal" value={form.price} onChange={set('price')} placeholder="0" />
        </Field>
        {!isNew && (
          <Link to={`/admin/promociones?producto=${id}`} className="-mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand">
            <Tag size={14} /> Ponerlo en promoción (precio anterior tachado)
          </Link>
        )}

        <Field label="Cómo se muestra el precio">
          <Segmented
            size="lg"
            className="flex w-full"
            value={form.priceMode}
            onChange={set('priceMode')}
            options={[
              { value: 'VISIBLE', label: 'Visible' },
              { value: 'OCULTO', label: 'Oculto' },
              { value: 'CONSULTAR', label: 'Consultar' },
            ]}
          />
        </Field>

        <Field label="Descripción" error={errs.description} htmlFor="desc">
          <Textarea id="desc" value={form.description} onChange={set('description')} rows={4} maxLength={4000} placeholder="Material, tipo de lente, protección UV, qué incluye…" />
        </Field>

        <div className="card divide-y divide-line">
          <ToggleRow label="Hay stock" checked={form.inStock} onChange={set('inStock')} />
          <ToggleRow label="Mostrar en la página" checked={form.visible} onChange={set('visible')} />
          <ToggleRow label="Destacar en la portada" checked={form.featured} onChange={set('featured')} />
        </div>

        {error && !Object.keys(errs).length && <ErrorBox>{errorMessage(error)}</ErrorBox>}
        {error && Object.keys(errs).length > 0 && <ErrorBox>Revisá los campos marcados.</ErrorBox>}

        {!isNew && (
          <button type="button" onClick={remove} className="flex items-center gap-2 text-sm font-medium text-brand">
            <Trash2 size={15} /> Borrar producto
          </button>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 p-4 backdrop-blur lg:left-52">
        <div className="mx-auto max-w-2xl">
          <Button type="submit" size="lg" className="w-full" loading={saving}>
            {isNew ? 'Crear producto' : 'Guardar cambios'}
          </Button>
        </div>
      </div>
    </form>
  );
}
