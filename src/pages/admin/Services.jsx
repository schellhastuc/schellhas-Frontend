import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { errorMessage, fieldErrors, toFormData } from '../../api/client';
import { del, patch, post, useAdminList, useAdminMutation } from '../../api/admin';
import { Button, Empty, ErrorBox, Field, Input, Select, Spinner, Textarea, Thumb, Toggle, useToast } from '../../components/ui';
import PageHeader from '../../components/admin/PageHeader';
import ImageField from '../../components/admin/ImageField';
import { SortableItem, SortableList } from '../../components/admin/Sortable';
import ServiceIcon, { SERVICE_ICON_OPTIONS } from '../../components/public/ServiceIcon';

const EMPTY = { title: '', tag: '', icon: 'file', summary: '', description: '', bullets: [], priceLabel: 'Consultar', note: '', visible: true };

function ServiceForm({ service, onDone }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [bullet, setBullet] = useState('');
  useEffect(() => {
    setForm(
      service
        ? {
            title: service.title,
            tag: service.tag || '',
            icon: service.icon,
            summary: service.summary || '',
            description: service.description || '',
            bullets: service.bullets,
            priceLabel: service.priceLabel,
            note: service.note || '',
            visible: service.visible,
          }
        : EMPTY,
    );
    setFile(null);
  }, [service]);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
  const save = useAdminMutation(
    () => (service ? patch(`/admin/services/${service.id}`, toFormData(form, { image: file })) : post('/admin/services', toFormData(form, { image: file }))),
    ['services'],
  );
  const remove = useAdminMutation(() => del(`/admin/services/${service.id}`), ['services']);
  const errs = fieldErrors(save.error);

  const addBullet = () => {
    const b = bullet.trim();
    if (!b) return;
    setForm((f) => ({ ...f, bullets: [...f.bullets, b] }));
    setBullet('');
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(undefined, {
          onSuccess: () => {
            toast(service ? 'Servicio guardado' : 'Servicio creado');
            onDone();
          },
        });
      }}
      className="card space-y-4 p-6"
    >
      <h2 className="text-lg font-semibold">{service ? 'Editar servicio' : 'Nuevo servicio'}</h2>
      <Field label="Título" error={errs.title} htmlFor="st">
        <Input id="st" value={form.title} onChange={set('title')} required maxLength={80} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Etiqueta" hint="Ej: Con tu receta" htmlFor="stag">
          <Input id="stag" value={form.tag} onChange={set('tag')} maxLength={40} />
        </Field>
        <Field label="Ícono">
          <Select value={form.icon} onChange={set('icon')}>
            {SERVICE_ICON_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Resumen (para el inicio)" htmlFor="ssum">
        <Textarea id="ssum" value={form.summary} onChange={set('summary')} rows={2} maxLength={200} className="min-h-16" />
      </Field>
      <Field label="Descripción (página de servicios)" htmlFor="sdesc">
        <Textarea id="sdesc" value={form.description} onChange={set('description')} rows={3} maxLength={1000} />
      </Field>
      <Field label="Qué incluye" hint="Aparecen con un tilde. Máximo 12.">
        <div className="mb-2 flex flex-wrap gap-2">
          {form.bullets.map((b, i) => (
            <span key={`${b}-${i}`} className="inline-flex items-center gap-1 rounded-full bg-paper px-3 py-1 text-sm">
              {b}
              <button type="button" onClick={() => setForm((f) => ({ ...f, bullets: f.bullets.filter((_, j) => j !== i) }))} aria-label={`Quitar ${b}`}>
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={bullet}
            onChange={(e) => setBullet(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addBullet();
              }
            }}
            placeholder="Ej: Cambio de tornillos"
            maxLength={80}
          />
          <Button variant="secondary" onClick={addBullet} disabled={form.bullets.length >= 12}>
            Agregar
          </Button>
        </div>
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Precio" hint="Ej: Consultar, Según tu receta, $ 5.000" htmlFor="sprice">
          <Input id="sprice" value={form.priceLabel} onChange={set('priceLabel')} maxLength={40} required />
        </Field>
        <Field label="Nota" hint="Debajo del botón de WhatsApp" htmlFor="snote">
          <Input id="snote" value={form.note} onChange={set('note')} maxLength={200} />
        </Field>
      </div>
      <Field label="Foto">
        <ImageField currentUrl={service?.imageUrl} file={file} onChange={setFile} label="Cambiar foto" />
      </Field>
      <div className="flex items-center justify-between">
        <span className="text-[15px]">Mostrar en la página</span>
        <Toggle checked={form.visible} onChange={set('visible')} label="Mostrar en la página" />
      </div>
      {save.isError && <ErrorBox>{errorMessage(save.error)}</ErrorBox>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={save.isPending}>
          Guardar
        </Button>
        <Button variant="secondary" onClick={onDone}>
          Cancelar
        </Button>
        {service && (
          <Button
            variant="danger"
            className="ml-auto"
            onClick={() => {
              // eslint-disable-next-line no-alert
              if (window.confirm(`¿Borrar el servicio "${service.title}"?`)) remove.mutate(undefined, { onSuccess: onDone });
            }}
          >
            Borrar
          </Button>
        )}
      </div>
    </form>
  );
}

export default function Services() {
  const { data, isLoading } = useAdminList('services', '/admin/services');
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(undefined); // undefined = cerrado, null = nuevo
  useEffect(() => setItems(data || []), [data]);
  const reorder = useAdminMutation((ids) => patch('/admin/services/order', { ids }), ['services']);
  const toggle = useAdminMutation(({ id, visible }) => patch(`/admin/services/${id}`, toFormData({ visible })), ['services']);

  return (
    <>
      <PageHeader
        title="Servicios"
        subtitle="Lo que aparece en la sección Servicios del inicio y en su página. Arrastrá para ordenar."
        actions={
          <Button onClick={() => setEditing(null)}>
            <Plus size={18} /> Nuevo servicio
          </Button>
        }
      />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_420px]">
        <div className="card divide-y divide-line overflow-hidden">
          {isLoading ? (
            <Spinner />
          ) : !items.length ? (
            <Empty>Todavía no hay servicios.</Empty>
          ) : (
            <SortableList
              items={items}
              onReorder={(next) => {
                setItems(next);
                reorder.mutate(next.map((s) => s.id));
              }}
            >
              {items.map((s) => (
                <SortableItem key={s.id} id={s.id} className="bg-white">
                  {(handle) => (
                    <div className={`flex items-center gap-3 px-3 py-3 sm:px-5 ${editing?.id === s.id ? 'bg-brand-soft/40' : ''}`}>
                      {handle}
                      {s.imageUrl ? (
                        <Thumb src={s.imageUrl} className="size-12" />
                      ) : (
                        <span className="grid size-12 place-items-center rounded-lg bg-brand-soft text-brand">
                          <ServiceIcon name={s.icon} size={20} />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{s.title}</p>
                        <p className="text-sm text-muted">{s.priceLabel}</p>
                      </div>
                      <Toggle checked={s.visible} onChange={(v) => toggle.mutate({ id: s.id, visible: v })} label={`Mostrar ${s.title}`} />
                      <Button variant="secondary" size="sm" onClick={() => setEditing(s)}>
                        Editar
                      </Button>
                    </div>
                  )}
                </SortableItem>
              ))}
            </SortableList>
          )}
        </div>
        {editing !== undefined && <ServiceForm service={editing} onDone={() => setEditing(undefined)} />}
      </div>
    </>
  );
}
