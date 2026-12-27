import { useEffect, useMemo, useState } from 'react';
import { errorMessage, fieldErrors, toFormData } from '../../api/client';
import { del, patch, post, useAdminList, useAdminMutation } from '../../api/admin';
import { Button, Empty, ErrorBox, Field, Input, Spinner, Textarea, Thumb, Toggle, useConfirm, useSuccess } from '../../components/ui';
import PageHeader from '../../components/admin/PageHeader';
import ImageField from '../../components/admin/ImageField';
import { SortableItem, SortableList } from '../../components/admin/Sortable';
import ServiceIcon, { SERVICE_ICON_OPTIONS } from '../../components/public/ServiceIcon';

const SUMMARY_MAX_WORDS = 15; // el backend valida lo mismo
const countWords = (v) => (v ? v.trim().split(/\s+/).filter(Boolean).length : 0);

const EMPTY = { title: '', tag: '', icon: 'file', summary: '', description: '', visible: true };

function ServiceForm({ service, onDone }) {
  const success = useSuccess();
  const confirm = useConfirm();
  const initial = useMemo(
    () =>
      service
        ? {
            title: service.title,
            tag: service.tag || '',
            icon: service.icon,
            summary: service.summary || '',
            description: service.description || '',
            visible: service.visible,
          }
        : EMPTY,
    [service],
  );
  const [form, setForm] = useState(initial);
  const [file, setFile] = useState(null);
  useEffect(() => {
    setForm(initial);
    setFile(null);
  }, [initial]);
  // "Guardar" solo aparece si hay algo para guardar
  const dirty = !!file || JSON.stringify(form) !== JSON.stringify(initial);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
  const save = useAdminMutation(
    async () => (service ? patch(`/admin/services/${service.id}`, await toFormData(form, { image: file })) : post('/admin/services', await toFormData(form, { image: file }))),
    ['services'],
  );
  const remove = useAdminMutation(() => del(`/admin/services/${service.id}`), ['services']);
  const errs = fieldErrors(save.error);
  const summaryWords = countWords(form.summary);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (summaryWords > SUMMARY_MAX_WORDS) return;
        save.mutate(undefined, {
          onSuccess: () => {
            success(service ? '¡Servicio guardado!' : '¡Servicio creado!', 'Los cambios se guardaron correctamente.');
            onDone();
          },
        });
      }}
      // Mismos espacios y tamaños que el modal de producto
      className="card space-y-2 p-4 sm:p-5 [&_input]:h-9 [&_input]:text-sm [&_label]:mb-1 [&_select]:h-9 [&_select]:text-sm [&_textarea]:text-sm"
    >
      <h2 className="text-lg font-semibold">{service ? 'Editar servicio' : 'Nuevo servicio'}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Título" error={errs.title} htmlFor="st">
          <Input id="st" value={form.title} onChange={set('title')} required maxLength={80} />
        </Field>
        <Field label="Etiqueta" hint="Ej: Con tu receta" htmlFor="stag">
          <Input id="stag" value={form.tag} onChange={set('tag')} maxLength={40} />
        </Field>
      </div>
      <Field label="Ícono">
        <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Ícono">
          {SERVICE_ICON_OPTIONS.map((o) => {
            const active = form.icon === o.value;
            return (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => set('icon')(o.value)}
                className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2.5 text-xs font-medium transition ${
                  active ? 'border-brand bg-brand-soft text-brand ring-1 ring-brand' : 'border-line bg-white text-ink/70 hover:border-ink/30 hover:text-ink'
                }`}
              >
                <ServiceIcon name={o.value} size={20} />
                {o.label}
              </button>
            );
          })}
        </div>
      </Field>
      <Field
        label="Resumen (para el inicio)"
        hint={
          <span className={summaryWords > SUMMARY_MAX_WORDS ? 'font-semibold text-brand' : ''}>
            {summaryWords}/{SUMMARY_MAX_WORDS} palabras
          </span>
        }
        htmlFor="ssum"
      >
        <Textarea id="ssum" value={form.summary} onChange={set('summary')} rows={2} maxLength={200} className="!min-h-0 resize-none !py-2" />
      </Field>
      <Field label="Descripción (página de servicios)" htmlFor="sdesc">
        <Textarea id="sdesc" value={form.description} onChange={set('description')} rows={2} maxLength={1000} className="!min-h-0 resize-y !py-2" />
      </Field>
      <Field label="Foto">
        <ImageField currentUrl={service?.imageUrl} file={file} onChange={setFile} label="Cambiar foto" />
      </Field>
      <div className="flex items-center justify-between">
        <span className="text-sm">Mostrar en la página</span>
        <Toggle checked={form.visible} onChange={set('visible')} label="Mostrar en la página" />
      </div>
      {summaryWords > SUMMARY_MAX_WORDS && <ErrorBox>El resumen puede tener hasta {SUMMARY_MAX_WORDS} palabras.</ErrorBox>}
      {save.isError && <ErrorBox>{errorMessage(save.error)}</ErrorBox>}
      <div className="flex flex-wrap gap-2 pt-1">
        {dirty && (
          <Button type="submit" size="sm" loading={save.isPending}>
            Guardar
          </Button>
        )}
        <Button variant="secondary" size="sm" onClick={onDone}>
          Cancelar
        </Button>
        {service && (
          <Button
            variant="danger"
            size="sm"
            className="ml-auto"
            onClick={async () => {
              if (await confirm({ title: `¿Borrar el servicio "${service.title}"?`, confirmText: 'Borrar', danger: true })) remove.mutate(undefined, { onSuccess: onDone });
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
  const [editing, setEditing] = useState(null); // null = nuevo servicio (el formulario siempre está a la derecha)
  const [formKey, setFormKey] = useState(0); // para dejar el formulario limpio después de guardar o cancelar
  const done = () => {
    setEditing(null);
    setFormKey((k) => k + 1);
  };
  useEffect(() => setItems(data || []), [data]);
  const reorder = useAdminMutation((ids) => patch('/admin/services/order', { ids }), ['services']);
  const toggle = useAdminMutation(async ({ id, visible }) => patch(`/admin/services/${id}`, await toFormData({ visible })), ['services']);

  return (
    <>
      <PageHeader title="Servicios" subtitle="Lo que aparece en la sección Servicios del inicio y en su página. Arrastrá para ordenar." />
      <div className="grid items-start gap-6 lg:grid-cols-[2fr_3fr]">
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
                        <p className="text-sm text-muted">{s.tag || 'Sin etiqueta'}</p>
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
        <ServiceForm key={editing?.id ?? `nuevo-${formKey}`} service={editing} onDone={done} />
      </div>
    </>
  );
}
