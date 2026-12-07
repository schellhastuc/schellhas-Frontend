import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { errorMessage, fieldErrors, toFormData } from '../../api/client';
import { del, patch, post, useAdminList, useAdminMutation, useCategories } from '../../api/admin';
import { Button, Empty, ErrorBox, Field, Input, Select, Spinner, Textarea, Thumb, Toggle, useToast } from '../../components/ui';
import PageHeader from '../../components/admin/PageHeader';
import ImageField from '../../components/admin/ImageField';
import { SortableItem, SortableList } from '../../components/admin/Sortable';
import { HeroSlide } from '../../components/public/HeroCarousel';

const EMPTY = { kicker: '', title: '', text: '', buttonText: 'Ver catálogo', buttonTarget: 'catalogo', visible: true };

function TargetSelect({ value, onChange }) {
  const { data: categories = [] } = useCategories();
  const isUrl = value.startsWith('url:');
  return (
    <div className="space-y-2">
      <Select value={isUrl ? 'url:' : value} onChange={(e) => onChange(e.target.value === 'url:' ? 'url:https://' : e.target.value)}>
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

export default function Banners() {
  const toast = useToast();
  const { data, isLoading } = useAdminList('banners', '/admin/banners');
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState(null); // null = nuevo
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    setItems(data || []);
    if (selectedId === null && data) setSelectedId(data[0]?.id ?? -1);
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const selected = items.find((b) => b.id === selectedId) || null;
  useEffect(() => {
    setForm(selected ? { kicker: selected.kicker || '', title: selected.title, text: selected.text || '', buttonText: selected.buttonText || '', buttonTarget: selected.buttonTarget, visible: selected.visible } : EMPTY);
    setFile(null);
  }, [selectedId, data]); // eslint-disable-line react-hooks/exhaustive-deps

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
  const save = useAdminMutation(
    () => (selected ? patch(`/admin/banners/${selected.id}`, toFormData(form, { image: file })) : post('/admin/banners', toFormData(form, { image: file }))),
    ['banners'],
  );
  const remove = useAdminMutation(() => del(`/admin/banners/${selected.id}`), ['banners']);
  const reorder = useAdminMutation((ids) => patch('/admin/banners/order', { ids }), ['banners']);
  const toggle = useAdminMutation(({ id, visible }) => patch(`/admin/banners/${id}`, toFormData({ visible })), ['banners']);
  const errs = fieldErrors(save.error);

  const submit = (e) => {
    e.preventDefault();
    save.mutate(undefined, {
      onSuccess: (b) => {
        toast(selected ? 'Banner guardado' : 'Banner creado');
        setSelectedId(b.id);
      },
    });
  };

  const startNew = () => {
    setSelectedId(-1);
    setForm(EMPTY);
    setFile(null);
  };

  return (
    <>
      <PageHeader
        title="Portada"
        subtitle="Los banners grandes del inicio. Si hay más de uno activo, van pasando solos."
        actions={
          <Button onClick={startNew}>
            <Plus size={18} /> Nuevo banner
          </Button>
        }
      />
      <div className="grid items-start gap-6 lg:grid-cols-[300px_1fr]">
        <div className="space-y-2">
          {isLoading ? (
            <Spinner />
          ) : !items.length ? (
            <Empty>Todavía no hay banners.</Empty>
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
                    <div
                      className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border bg-white p-2.5 ${b.id === selectedId ? 'border-brand ring-1 ring-brand' : 'border-line'}`}
                      onClick={() => setSelectedId(b.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && setSelectedId(b.id)}
                    >
                      {handle}
                      <div className="flex h-10 w-14 shrink-0 overflow-hidden rounded-md border border-line">
                        <span className="w-1/2 bg-brand" />
                        <Thumb src={b.imageUrl} className="h-full w-1/2 rounded-none border-0" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{b.title}</p>
                        <p className="text-xs text-muted">{b.visible ? 'Se muestra' : 'Oculto'}</p>
                      </div>
                      <span onClick={(e) => e.stopPropagation()} role="presentation">
                        <Toggle checked={b.visible} onChange={(v) => toggle.mutate({ id: b.id, visible: v })} label="Mostrar banner" />
                      </span>
                    </div>
                  )}
                </SortableItem>
              ))}
            </SortableList>
          )}
        </div>

        <div className="space-y-5">
          <div>
            <p className="mb-2 text-sm font-semibold">Vista previa</p>
            <HeroSlide preview banner={{ ...form, title: form.title || 'Título del banner', imageUrl: preview || selected?.imageUrl }} />
          </div>
          <form onSubmit={submit} className="card space-y-4 p-6">
            <h2 className="text-lg font-semibold">{selected ? 'Editar banner' : 'Nuevo banner'}</h2>
            <Field label="Frase chica (opcional)" htmlFor="bk">
              <Input id="bk" value={form.kicker} onChange={set('kicker')} maxLength={80} />
            </Field>
            <Field label="Título" error={errs.title} htmlFor="bt">
              <Input id="bt" value={form.title} onChange={set('title')} required maxLength={120} />
            </Field>
            <Field label="Texto" error={errs.text} htmlFor="bx">
              <Textarea id="bx" value={form.text} onChange={set('text')} rows={2} maxLength={300} className="min-h-16" />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Texto del botón" htmlFor="bb">
                <Input id="bb" value={form.buttonText} onChange={set('buttonText')} maxLength={40} />
              </Field>
              <Field label="El botón lleva a" error={errs.buttonTarget}>
                <TargetSelect value={form.buttonTarget} onChange={set('buttonTarget')} />
              </Field>
            </div>
            <Field label="Foto">
              <ImageField currentUrl={selected?.imageUrl} file={file} onChange={setFile} label="Cambiar foto" hint="Ideal horizontal. Se achica sola al subirla." className="h-24 w-28" />
            </Field>
            {save.isError && <ErrorBox>{errorMessage(save.error)}</ErrorBox>}
            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" loading={save.isPending}>
                Guardar cambios
              </Button>
              <Button variant="secondary" onClick={() => window.open('/', '_blank')}>
                Ver en la página
              </Button>
              {selected && (
                <button
                  type="button"
                  className="ml-auto text-sm font-semibold text-brand"
                  onClick={() => {
                    // eslint-disable-next-line no-alert
                    if (window.confirm('¿Eliminar este banner?')) remove.mutate(undefined, { onSuccess: () => { toast('Banner eliminado'); setSelectedId(items.find((i) => i.id !== selected.id)?.id ?? -1); } });
                  }}
                >
                  Eliminar banner
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
