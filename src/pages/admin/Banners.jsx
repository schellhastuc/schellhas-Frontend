import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Move, Plus, ZoomIn } from 'lucide-react';
import { errorMessage, fieldErrors, toFormData } from '../../api/client';
import { del, patch, post, useAdminList, useAdminMutation, useCategories } from '../../api/admin';
import { Button, Empty, ErrorBox, Field, Input, Modal, Segmented, Select, Spinner, Textarea, Thumb, Toggle, useConfirm, useSuccess, useToast } from '../../components/ui';
import PageHeader from '../../components/admin/PageHeader';
import ImageField from '../../components/admin/ImageField';
import { SortableItem, SortableList } from '../../components/admin/Sortable';
import { HeroSlide } from '../../components/public/HeroCarousel';

const EMPTY = { layout: 'SPLIT', kicker: '', title: '', text: '', buttonText: 'Ver catálogo', buttonTarget: 'catalogo', visible: true, imageX: 50, imageY: 50, imageZoom: 100 };

// "Texto + foto" tiene alto fijo: límite de palabras para que el texto entre (el backend valida lo mismo).
const WORD_LIMITS = { kicker: 5, title: 7, text: 20 };
const countWords = (v) => (v ? v.trim().split(/\s+/).filter(Boolean).length : 0);

function WordCount({ value, max }) {
  const n = countWords(value);
  return <span className={n > max ? 'font-semibold text-brand' : ''}>{`${n}/${max} palabras`}</span>;
}

const LAYOUTS = [
  { value: 'SPLIT', label: 'Texto + foto' },
  { value: 'IMAGE', label: 'Solo imagen' },
];

const toForm = (b) =>
  b
    ? {
        layout: b.layout || 'SPLIT',
        kicker: b.kicker || '',
        title: b.title,
        text: b.text || '',
        buttonText: b.buttonText || '',
        buttonTarget: b.buttonTarget,
        visible: b.visible,
        imageX: b.imageX ?? 50,
        imageY: b.imageY ?? 50,
        imageZoom: b.imageZoom ?? 100,
      }
    : EMPTY;

function TargetSelect({ value, onChange, allowNone }) {
  const { data: categories = [] } = useCategories();
  const isUrl = value.startsWith('url:');
  return (
    <div className="space-y-2">
      <Select value={isUrl ? 'url:' : value} onChange={(e) => onChange(e.target.value === 'url:' ? 'url:https://' : e.target.value)}>
        {allowNone && <option value="ninguno">No lleva a ningún lado</option>}
        <option value="catalogo">El catálogo</option>
        <option value="promociones">Promociones</option>
        <option value="servicios">Servicios</option>
        <option value="whatsapp">WhatsApp</option>
        {categories.map((c) => (
          <option key={c.id} value={`categoria:${c.slug}`}>
            Categoría: {c.name}
          </option>
        ))}
        <option value="url:">Otro link…</option>
      </Select>
      {isUrl && <Input value={value.slice(4)} onChange={(e) => onChange(`url:${e.target.value}`)} placeholder="https://…" />}
    </div>
  );
}

/** Modal para crear o editar un banner (banner = null → nuevo). */
function BannerModal({ banner, onClose }) {
  const toast = useToast();
  const success = useSuccess();
  const confirm = useConfirm();
  const initial = useMemo(() => toForm(banner), [banner]);
  const [form, setForm] = useState(initial);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [localError, setLocalError] = useState(null);

  // Foto nueva: arranca centrada
  const changeFile = (f) => {
    setFile(f);
    setForm((prev) => ({ ...prev, imageX: 50, imageY: 50, imageZoom: 100 }));
  };

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
  const isImage = form.layout === 'IMAGE';
  const imageUrl = preview || banner?.imageUrl;

  const save = useAdminMutation(
    async () => (banner ? patch(`/admin/banners/${banner.id}`, await toFormData(form, { image: file })) : post('/admin/banners', await toFormData(form, { image: file }))),
    ['banners'],
  );
  const remove = useAdminMutation(() => del(`/admin/banners/${banner.id}`), ['banners']);
  const errs = fieldErrors(save.error);

  const dirty = !!file || JSON.stringify(form) !== JSON.stringify(initial);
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
    onClose();
  };

  const changeLayout = (layout) => {
    setLocalError(null);
    setForm((f) => ({
      ...f,
      layout,
      // "Sin link" solo existe en "solo imagen"
      buttonTarget: layout === 'SPLIT' && f.buttonTarget === 'ninguno' ? 'catalogo' : f.buttonTarget,
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    if (isImage && !imageUrl) {
      setLocalError('Subí la imagen del banner.');
      return;
    }
    if (!isImage && Object.entries(WORD_LIMITS).some(([k, max]) => countWords(form[k]) > max)) {
      setLocalError('Acortá los textos marcados en rojo: el banner tiene alto fijo y no entrarían.');
      return;
    }
    setLocalError(null);
    save.mutate(undefined, {
      onSuccess: () => {
        success(banner ? '¡Banner guardado!' : '¡Banner creado!', 'Los cambios se guardaron correctamente.');
        onClose();
      },
    });
  };

  const removeBanner = async () => {
    if (!(await confirm({ title: '¿Eliminar este banner?', message: 'Deja de mostrarse en la portada.', confirmText: 'Eliminar', danger: true }))) return;
    remove.mutate(undefined, {
      onSuccess: () => {
        toast('Banner eliminado');
        onClose();
      },
    });
  };

  return (
    <Modal open onClose={requestClose} title={banner ? 'Editar banner' : 'Nuevo banner'} className="!p-4 sm:max-w-4xl sm:!p-5">
      <form
        onSubmit={submit}
        // Mismos espacios y tamaños que el modal de producto
        className="space-y-2 [&_input]:h-9 [&_input]:text-sm [&_label]:mb-1 [&_select]:h-9 [&_select]:text-sm [&_textarea]:py-2 [&_textarea]:text-sm"
      >
        <Field label="Tipo de banner">
          <Segmented value={form.layout} onChange={changeLayout} options={LAYOUTS} />
        </Field>

        {/* Vista previa a la izquierda · foto/imagen a la derecha */}
        <div className="grid gap-3 sm:grid-cols-[minmax(0,42rem)_1fr]">
          <div>
            <p className="mb-1 text-sm font-semibold">Vista previa</p>
            <HeroSlide
              preview
              banner={{ ...form, title: form.title || (isImage ? '' : 'Título del banner'), imageUrl }}
              onImageMove={(pos) => setForm((f) => ({ ...f, ...pos }))}
            />
            {imageUrl && (
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <Move size={12} /> Arrastrá la imagen para elegir qué parte se ve.
                </span>
                <label className="!mb-0 inline-flex items-center gap-2">
                  <ZoomIn size={13} /> Zoom
                  <input
                    type="range"
                    min={100}
                    max={300}
                    step={5}
                    value={form.imageZoom}
                    onChange={(e) => setForm((f) => ({ ...f, imageZoom: Number(e.target.value) }))}
                    className="!h-4 w-28 accent-brand"
                    aria-label="Zoom de la imagen"
                  />
                  <span className="w-9 tabular-nums">{form.imageZoom}%</span>
                </label>
                {(form.imageX !== 50 || form.imageY !== 50 || form.imageZoom !== 100) && (
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, imageX: 50, imageY: 50, imageZoom: 100 }))}
                    className="font-medium text-ink underline underline-offset-2"
                  >
                    Restablecer
                  </button>
                )}
              </div>
            )}
          </div>
          <Field label={isImage ? 'Imagen *' : 'Foto'}>
            <div className="[&>div]:flex-col [&>div]:items-stretch">
              <ImageField
                currentUrl={banner?.imageUrl}
                file={file}
                onChange={changeFile}
                label={imageUrl ? (isImage ? 'Cambiar imagen' : 'Cambiar foto') : isImage ? 'Subir imagen' : 'Subir foto'}
                accept="image/jpeg,image/png"
                hint={isImage ? 'JPG o PNG. Medida: 1920 × 640 px (3 a 1). Con esa medida se ve entera; con otra, se recortan los bordes.' : 'JPG o PNG. Horizontal, ideal 1500 × 620 px.'}
                className={`w-full ${isImage ? 'aspect-[3/1]' : 'aspect-[12/5]'} [&_img]:object-cover`}
              />
            </div>
          </Field>
        </div>

        {isImage ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nombre *" hint="Para identificarlo en la lista. No se muestra en la página." error={errs.title} htmlFor="bt">
                <Input id="bt" value={form.title} onChange={set('title')} required maxLength={120} placeholder="Ej: Promo día de la madre" />
              </Field>
              <Field label="Al tocar la imagen lleva a" error={errs.buttonTarget}>
                <TargetSelect value={form.buttonTarget} onChange={set('buttonTarget')} allowNone />
              </Field>
            </div>
          </>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Field label="Título *" hint={<WordCount value={form.title} max={WORD_LIMITS.title} />} error={errs.title} htmlFor="bt">
                  <Input id="bt" value={form.title} onChange={set('title')} required maxLength={60} />
                </Field>
                <Field label="Frase chica (opcional)" hint={<WordCount value={form.kicker} max={WORD_LIMITS.kicker} />} htmlFor="bk">
                  <Input id="bk" value={form.kicker} onChange={set('kicker')} maxLength={40} />
                </Field>
              </div>
              {/* El texto ocupa el mismo alto que Título + Frase chica */}
              <Field label="Texto" hint={<WordCount value={form.text} max={WORD_LIMITS.text} />} error={errs.text} htmlFor="bx" className="flex flex-col">
                <Textarea id="bx" value={form.text} onChange={set('text')} maxLength={160} className="min-h-16 flex-1" />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Texto del botón" htmlFor="bb">
                <Input id="bb" value={form.buttonText} onChange={set('buttonText')} maxLength={40} />
              </Field>
              <Field label="El botón lleva a" error={errs.buttonTarget}>
                <TargetSelect value={form.buttonTarget} onChange={set('buttonTarget')} />
              </Field>
            </div>
          </>
        )}

        {localError && <ErrorBox>{localError}</ErrorBox>}
        {save.isError && <ErrorBox>{errorMessage(save.error)}</ErrorBox>}

        <div className="flex items-center gap-3 pt-1">
          {banner && (
            <button type="button" onClick={removeBanner} className="text-sm font-semibold text-brand">
              Eliminar banner
            </button>
          )}
          <div className="ml-auto flex gap-2">
            <Button variant="secondary" size="sm" onClick={requestClose}>
              Cancelar
            </Button>
            {dirty && (
              <Button type="submit" size="sm" loading={save.isPending}>
                {banner ? 'Guardar cambios' : 'Crear banner'}
              </Button>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}

export default function Banners() {
  const { data, isLoading } = useAdminList('banners', '/admin/banners');
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null); // null = cerrado · 'new' = nuevo · id = editar

  useEffect(() => setItems(data || []), [data]);

  const reorder = useAdminMutation((ids) => patch('/admin/banners/order', { ids }), ['banners']);
  const toggle = useAdminMutation(async ({ id, visible }) => patch(`/admin/banners/${id}`, await toFormData({ visible })), ['banners']);
  const editingBanner = editing && editing !== 'new' ? items.find((b) => b.id === editing) : null;

  return (
    <>
      <PageHeader
        title="Portada"
        subtitle="Los banners grandes del inicio. Si hay más de uno activo, van pasando solos. Arrastralos para cambiar el orden."
        actions={
          <>
            <Button variant="secondary" onClick={() => window.open('/', '_blank')}>
              <ExternalLink size={16} /> Ver en la página
            </Button>
            <Button onClick={() => setEditing('new')}>
              <Plus size={18} /> Nuevo banner
            </Button>
          </>
        }
      />

      {isLoading ? (
        <Spinner />
      ) : !items.length ? (
        <div className="card">
          <Empty>Todavía no hay banners.</Empty>
        </div>
      ) : (
        <SortableList
          items={items}
          onReorder={(next) => {
            setItems(next);
            reorder.mutate(next.map((b) => b.id));
          }}
        >
          {items.map((b) => (
            <SortableItem key={b.id} id={b.id} className="mb-2">
              {(handle) => (
                <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-2.5">
                  {handle}
                  {b.layout === 'IMAGE' ? (
                    <Thumb src={b.imageUrl} className="h-12 w-36 [&_img]:object-cover" />
                  ) : (
                    <div className="flex h-12 w-36 shrink-0 overflow-hidden rounded-lg border border-line">
                      <span className="w-[35%] bg-white" />
                      <Thumb src={b.imageUrl} className="h-full w-[65%] rounded-none border-0 [&_img]:object-cover" />
                    </div>
                  )}
                  <button type="button" onClick={() => setEditing(b.id)} className="min-w-0 flex-1 text-left">
                    <p className="truncate text-sm font-semibold">{b.title}</p>
                    <p className="text-xs text-muted">
                      {b.layout === 'IMAGE' ? 'Solo imagen' : 'Texto + foto'} · {b.visible ? 'Se muestra' : 'Oculto'}
                    </p>
                  </button>
                  <Toggle checked={b.visible} onChange={(v) => toggle.mutate({ id: b.id, visible: v })} label="Mostrar banner" />
                  <Button variant="secondary" size="sm" onClick={() => setEditing(b.id)}>
                    Editar
                  </Button>
                </div>
              )}
            </SortableItem>
          ))}
        </SortableList>
      )}

      {editing && (editing === 'new' || editingBanner) && <BannerModal key={editing} banner={editingBanner} onClose={() => setEditing(null)} />}
    </>
  );
}
