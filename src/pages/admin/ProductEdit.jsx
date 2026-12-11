import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, Tag, Trash2 } from 'lucide-react';
import { api, errorMessage, fieldErrors, toFormData } from '../../api/client';
import { del, get, patch, post, useCategories } from '../../api/admin';
import { Button, ErrorBox, Field, Input, Modal, Segmented, Select, Spinner, Textarea, Toggle, useConfirm, useSuccess, useToast } from '../../components/ui';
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
    <div className="flex items-center justify-between gap-4 px-3.5 py-2">
      <div>
        <p className="text-sm">{label}</p>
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
          <div key={img.key} className="group relative size-20 overflow-hidden rounded-xl border border-line bg-white">
            <img src={img.url} alt="" className="h-full w-full object-contain p-1.5" />
            {idx === 0 && <span className="absolute bottom-1 left-1 rounded bg-ink px-1.5 py-0.5 text-[10px] font-medium text-white">Principal</span>}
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
          className="grid size-20 place-items-center rounded-xl border-2 border-dashed border-neutral-400 text-neutral-500 hover:border-ink hover:text-ink"
          aria-label="Agregar fotos"
        >
          {uploading ? <Loader2 className="animate-spin" /> : <Plus size={22} />}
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
      <p className="mt-1 text-xs text-muted">La imagen se achica sola.</p>
    </div>
  );
}

/** Modal de alta/edición de producto. Se abre sobre la lista (rutas /admin/productos/nuevo y /admin/productos/:id). */
export default function ProductEdit() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const success = useSuccess();
  const confirm = useConfirm();
  const { data: categories = [] } = useCategories();
  const product = useQuery({ queryKey: ['products', 'detail', id], queryFn: () => get(`/admin/products/${id}`), enabled: !isNew });

  const [form, setForm] = useState(EMPTY);
  const [initial, setInitial] = useState(EMPTY); // para saber si hay cambios sin guardar
  const [images, setImages] = useState([]);
  const [pending, setPending] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (product.data) {
      const p = product.data;
      const loaded = {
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
      };
      setForm(loaded);
      setInitial(loaded);
      setImages(p.images);
    }
  }, [product.data]);

  useEffect(() => {
    if (isNew && !form.categoryId && categories[0]) {
      setForm((f) => ({ ...f, categoryId: String(categories[0].id) }));
      setInitial((f) => ({ ...f, categoryId: String(categories[0].id) }));
    }
  }, [isNew, categories, form.categoryId]);

  // Libera las previsualizaciones locales
  useEffect(() => () => pending.forEach((p) => URL.revokeObjectURL(p.preview)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
  const errs = fieldErrors(error);
  const close = () => navigate('/admin/productos');
  const dirty = pending.length > 0 || JSON.stringify(form) !== JSON.stringify(initial);
  const requestClose = async () => {
    if (
      dirty &&
      !(await confirm({
        title: '¿Salir sin guardar?',
        message: 'Hiciste cambios que todavía no guardaste. Si salís, se pierden.',
        confirmText: 'Salir sin guardar',
        cancelText: 'Seguir editando',
      }))
    )
      return;
    close();
  };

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
    if (!(await confirm({ title: '¿Borrar esta foto?', confirmText: 'Borrar', danger: true }))) return;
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
        success('¡Producto creado!', 'Ya está cargado en la lista de productos.');
        close();
      } else {
        await patch(`/admin/products/${id}`, body);
        refresh();
        success('¡Cambios guardados!', 'El producto se actualizó correctamente.');
        close();
      }
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!(await confirm({ title: `¿Borrar "${form.name}"?`, message: 'También se borran sus fotos y promociones.', confirmText: 'Borrar', danger: true }))) return;
    try {
      await del(`/admin/products/${id}`);
      refresh();
      toast('Producto borrado');
      close();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };

  const title = isNew ? 'Nuevo producto' : 'Editar producto';
  if (!isNew && (product.isLoading || product.isError)) {
    return (
      <Modal open onClose={close} title={title}>
        {product.isLoading ? <Spinner /> : <ErrorBox>{errorMessage(product.error, 'No se encontró el producto')}</ErrorBox>}
      </Modal>
    );
  }

  return (
    <Modal open onClose={requestClose} title={title} className="!p-4 sm:max-w-3xl sm:!p-5">
      <form
        onSubmit={save}
        // Versión compacta: campos de 36px, textos de 14px y poco espacio, para que entre sin scroll
        className="space-y-2 [&_input]:h-9 [&_input]:text-sm [&_label]:mb-1 [&_select]:h-9 [&_select]:text-sm [&_textarea]:py-2 [&_textarea]:text-sm"
      >
        <section>
          <h3 className="mb-1 text-sm font-semibold">Fotos</h3>
          <Photos images={images} pending={pending} onAdd={addPhotos} onRemove={removePhoto} onMakeMain={makeMain} uploading={uploading} />
        </section>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nombre *" error={errs.name} htmlFor="name">
            <Input id="name" value={form.name} onChange={set('name')} required maxLength={120} />
          </Field>
          <Field label="Categoría *" error={errs.categoryId} htmlFor="cat">
            <Select id="cat" value={form.categoryId} onChange={set('categoryId')} required>
              {categories.length === 0 && <option value="">Primero creá una categoría</option>}
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Marca" htmlFor="brand">
            <Input id="brand" value={form.brand} onChange={set('brand')} maxLength={80} placeholder="Opcional" />
          </Field>
          <Field label="Para" htmlFor="aud">
            <Select id="aud" value={form.audience} onChange={set('audience')}>
              <option value="">Sin especificar</option>
              {AUDIENCES.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Precio" error={errs.price} htmlFor="price">
            <Input id="price" prefix="$" inputMode="decimal" value={form.price} onChange={set('price')} placeholder="0" />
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
        {!isNew && (
          <Link to={`/admin/promociones?producto=${id}`} className="-mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-brand">
            <Tag size={14} /> Ponerlo en promoción (precio anterior tachado)
          </Link>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Descripción" error={errs.description} htmlFor="desc" className="flex flex-col">
            <Textarea
              id="desc"
              value={form.description}
              onChange={set('description')}
              rows={4}
              maxLength={4000}
              placeholder="Material, tipo de lente, protección UV, qué incluye…"
              className="flex-1"
            />
          </Field>
          <Field label="Opciones">
            <div className="card divide-y divide-line">
              <ToggleRow label="Hay stock" checked={form.inStock} onChange={set('inStock')} />
              <ToggleRow label="Mostrar en la página" checked={form.visible} onChange={set('visible')} />
              <ToggleRow label="Destacar en la portada" checked={form.featured} onChange={set('featured')} />
            </div>
          </Field>
        </div>

        {error && !Object.keys(errs).length && <ErrorBox>{errorMessage(error)}</ErrorBox>}
        {error && Object.keys(errs).length > 0 && <ErrorBox>Revisá los campos marcados.</ErrorBox>}

        <div className="flex items-center gap-3 pt-1">
          {!isNew && (
            <button type="button" onClick={remove} className="flex items-center gap-2 text-sm font-medium text-brand">
              <Trash2 size={15} /> Borrar producto
            </button>
          )}
          <div className="ml-auto flex gap-3">
            <Button variant="secondary" size="sm" onClick={requestClose}>
              Cancelar
            </Button>
            <Button type="submit" size="sm" loading={saving}>
              {isNew ? 'Crear producto' : 'Guardar cambios'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
