import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { errorMessage, fieldErrors } from '../../api/client';
import { get, patch, post, useAdminMutation } from '../../api/admin';
import { Button, ErrorBox, Field, Input, Spinner, useSuccess } from '../../components/ui';
import { branchMapQuery, branchMapsLink, mapEmbedUrl } from '../../lib/site';
import PageHeader from '../../components/admin/PageHeader';

// Se guarda como 549 + número (formato de WhatsApp); en el panel se muestra y se carga sin el 549.
const localNumber = (whatsapp = '') => (whatsapp.startsWith('549') ? whatsapp.slice(3) : whatsapp);

const toForm = (b) => ({ name: b.name, address: b.address, whatsapp: localNumber(b.whatsapp), mapsUrl: b.mapsUrl || '' });

/** Vista previa del mapa tal como se va a ver en la web. Espera a que dejen de escribir para no recargar en cada tecla. */
function MapPreview({ query }) {
  const [shown, setShown] = useState(query);
  useEffect(() => {
    const t = setTimeout(() => setShown(query), 700);
    return () => clearTimeout(t);
  }, [query]);
  return (
    <div>
      <p className="mb-1 text-sm font-medium">Así se ve en el mapa</p>
      <iframe title="Vista previa del mapa" src={mapEmbedUrl(shown)} className="h-44 w-full rounded-xl border border-line" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      <p className="mt-1 text-xs text-muted">Si el mapa no marca el local, revisá la dirección.</p>
    </div>
  );
}

function BranchForm({ branch }) {
  const success = useSuccess();
  const [form, setForm] = useState(() => toForm(branch));
  useEffect(() => setForm(toForm(branch)), [branch]);
  // "Guardar" solo aparece si hay algo para guardar
  const dirty = JSON.stringify(form) !== JSON.stringify(toForm(branch));
  const save = useAdminMutation(() => patch(`/admin/branches/${branch.id}`, form), ['branches']);
  const errs = fieldErrors(save.error);
  return (
    <form
      className="card space-y-2 p-4 sm:p-5 [&_input]:h-9 [&_input]:text-sm [&_label]:mb-1"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(undefined, { onSuccess: () => success('¡Local guardado!', 'Los datos del local se actualizaron.') });
      }}
    >
      <Field label="Zona" error={errs.name}>
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      </Field>
      <Field label="Dirección" hint="Solo calle y número. Ej: Av. 24 de Septiembre 680" error={errs.address}>
        <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
      </Field>
      <Field label="WhatsApp" hint="Característica + número, sin el 15. Ej: 3815123456" error={errs.whatsapp}>
        <Input
          value={form.whatsapp}
          onChange={(e) => setForm({ ...form, whatsapp: e.target.value.replace(/\D/g, '').slice(0, 11) })}
          inputMode="numeric"
          maxLength={11}
          placeholder="3815123456"
          required
        />
      </Field>
      <Field
        label="Link de Google Maps (opcional)"
        hint={'Para el botón "Cómo llegar". En Google Maps buscá el local, tocá "Compartir" y pegá el link acá. Si lo dejás vacío, se busca por la dirección.'}
        error={errs.mapsUrl}
      >
        <Input value={form.mapsUrl} onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })} placeholder="https://maps.app.goo.gl/..." inputMode="url" />
      </Field>
      <MapPreview query={branchMapQuery(form)} />
      {save.isError && !Object.keys(errs).length && <ErrorBox>{errorMessage(save.error)}</ErrorBox>}
      <div className="flex items-center justify-between gap-3 pt-1">
        {dirty && (
          <Button type="submit" size="sm" loading={save.isPending}>
            Guardar
          </Button>
        )}
        <a href={branchMapsLink(form)} target="_blank" rel="noreferrer" className="ml-auto text-sm font-medium text-brand hover:underline">
          Probar "Cómo llegar"
        </a>
      </div>
    </form>
  );
}

function PasswordForm() {
  const success = useSuccess();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const save = useAdminMutation(() => post('/auth/password', form), []);
  const errs = fieldErrors(save.error);
  return (
    <form
      className="card space-y-2 p-4 sm:p-5 [&_input]:h-9 [&_input]:text-sm [&_label]:mb-1"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(undefined, {
          onSuccess: () => {
            success('¡Contraseña cambiada!', 'La próxima vez entrá con la contraseña nueva.');
            setForm({ currentPassword: '', newPassword: '' });
          },
        });
      }}
    >
      <h2 className="font-semibold">Cambiar contraseña</h2>
      <Field label="Contraseña actual">
        <Input type="password" autoComplete="current-password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} required />
      </Field>
      <Field label="Nueva contraseña" hint="Mínimo 8 caracteres" error={errs.newPassword}>
        <Input type="password" autoComplete="new-password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} minLength={8} required />
      </Field>
      {save.isError && !Object.keys(errs).length && <ErrorBox>{errorMessage(save.error)}</ErrorBox>}
      <div className="pt-1">
        {form.currentPassword && form.newPassword && (
          <Button type="submit" size="sm" loading={save.isPending}>
            Cambiar contraseña
          </Button>
        )}
      </div>
    </form>
  );
}

export default function Settings() {
  const { data: branches, isLoading } = useQuery({ queryKey: ['branches'], queryFn: () => get('/admin/branches') });
  return (
    <>
      <PageHeader title="Ajustes" />
      {isLoading ? (
        <Spinner />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {branches?.map((b) => (
            <BranchForm key={b.id} branch={b} />
          ))}
        </div>
      )}
      <div className="mt-3 max-w-md">
        <PasswordForm />
      </div>
    </>
  );
}
