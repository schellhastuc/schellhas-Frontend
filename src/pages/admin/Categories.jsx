import { useEffect, useMemo, useState } from 'react';
import { errorMessage, fieldErrors, toFormData } from '../../api/client';
import { del, patch, post, useAdminMutation, useCategories } from '../../api/admin';
import { Button, Empty, ErrorBox, Field, Input, Spinner, Thumb, Toggle, useConfirm, useSuccess, useToast } from '../../components/ui';
import PageHeader from '../../components/admin/PageHeader';
import ImageField from '../../components/admin/ImageField';
import { SortableItem, SortableList } from '../../components/admin/Sortable';

const EMPTY = { name: '', subtitle: '', showOnHome: true };

function CategoryForm({ category, onDone }) {
  const toast = useToast();
  const success = useSuccess();
  const confirm = useConfirm();
  const initial = useMemo(() => (category ? { name: category.name, subtitle: category.subtitle || '', showOnHome: category.showOnHome } : EMPTY), [category]);
  const [form, setForm] = useState(initial);
  const [file, setFile] = useState(null);
  useEffect(() => {
    setForm(initial);
    setFile(null);
  }, [initial]);
  // "Guardar" solo aparece si hay algo para guardar
  const dirty = !!file || JSON.stringify(form) !== JSON.stringify(initial);

  const save = useAdminMutation(
    async () => {
      const fd = await toFormData(form, { image: file });
      return category ? patch(`/admin/categories/${category.id}`, fd) : post('/admin/categories', fd);
    },
    ['categories', 'products'],
  );
  const remove = useAdminMutation(() => del(`/admin/categories/${category.id}`), ['categories']);
  const errs = fieldErrors(save.error);

  const submit = (e) => {
    e.preventDefault();
    save.mutate(undefined, {
      onSuccess: () => {
        success(category ? '¡Categoría guardada!' : '¡Categoría creada!', 'Los cambios se guardaron correctamente.');
        if (!category) {
          setForm(EMPTY);
          setFile(null);
        }
        onDone?.();
      },
    });
  };

  return (
    <form onSubmit={submit} className="card space-y-4 p-6">
      <h2 className="text-lg font-semibold">{category ? 'Editar categoría' : 'Nueva categoría'}</h2>
      <Field label="Nombre" error={errs.name} htmlFor="cname">
        <Input id="cname" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej: Anteojos para niños" required />
      </Field>
      <Field label="Bajada (opcional)" hint="Texto chico debajo del nombre. Ej: Con filtro UV" htmlFor="csub">
        <Input id="csub" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} maxLength={120} />
      </Field>
      <Field label="Imagen" hint="Se muestra en las tarjetas de categorías del inicio.">
        <ImageField currentUrl={category?.imageUrl} file={file} onChange={setFile} />
      </Field>
      <div className="flex items-center justify-between">
        <span className="text-[15px]">Mostrar en el inicio</span>
        <Toggle checked={form.showOnHome} onChange={(v) => setForm({ ...form, showOnHome: v })} label="Mostrar en el inicio" />
      </div>
      {save.isError && <ErrorBox>{errorMessage(save.error)}</ErrorBox>}
      {remove.isError && <ErrorBox>{errorMessage(remove.error)}</ErrorBox>}
      <div className="flex flex-wrap items-center gap-2">
        {dirty && (
          <Button type="submit" loading={save.isPending}>
            Guardar
          </Button>
        )}
        {category && (
          <>
            <Button variant="secondary" onClick={onDone}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              className="ml-auto"
              loading={remove.isPending}
              onClick={async () => {
                if (await confirm({ title: `¿Borrar la categoría "${category.name}"?`, confirmText: 'Borrar', danger: true })) remove.mutate(undefined, { onSuccess: () => { toast('Categoría borrada'); onDone(); } });
              }}
            >
              Borrar
            </Button>
          </>
        )}
      </div>
    </form>
  );
}

export default function Categories() {
  const toast = useToast();
  const { data, isLoading } = useCategories();
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  useEffect(() => setItems(data || []), [data]);

  const reorder = useAdminMutation((ids) => patch('/admin/categories/order', { ids }), ['categories']);
  const toggleHome = useAdminMutation(async ({ id, value }) => patch(`/admin/categories/${id}`, await toFormData({ showOnHome: value })), ['categories']);

  const onReorder = (next) => {
    setItems(next);
    reorder.mutate(next.map((c) => c.id), { onError: (e) => toast(errorMessage(e), 'error') });
  };

  return (
    <>
      <PageHeader title="Categorías" subtitle="Arrastrá para cambiar el orden en que aparecen en la página." />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card divide-y divide-line overflow-hidden">
          {isLoading ? (
            <Spinner />
          ) : !items.length ? (
            <Empty>Todavía no hay categorías.</Empty>
          ) : (
            <SortableList items={items} onReorder={onReorder}>
              {items.map((c) => (
                <SortableItem key={c.id} id={c.id} className="bg-white">
                  {(handle) => (
                    <div className={`flex items-center gap-3 px-3 py-3 sm:px-5 ${editing?.id === c.id ? 'bg-brand-soft/40' : ''}`}>
                      {handle}
                      <Thumb src={c.imageUrl} className="size-12 sm:size-14" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{c.name}</p>
                        <p className="text-sm text-muted">{c.productCount} productos</p>
                      </div>
                      <span className="hidden text-sm text-ink/70 sm:inline">En el inicio</span>
                      <Toggle checked={c.showOnHome} onChange={(v) => toggleHome.mutate({ id: c.id, value: v })} label={`Mostrar ${c.name} en el inicio`} />
                      <Button variant="secondary" size="sm" onClick={() => setEditing(c)}>
                        Editar
                      </Button>
                    </div>
                  )}
                </SortableItem>
              ))}
            </SortableList>
          )}
        </div>
        <CategoryForm category={editing} onDone={() => setEditing(null)} />
      </div>
    </>
  );
}
