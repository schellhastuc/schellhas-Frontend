import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { errorMessage, fieldErrors } from '../../api/client';
import { get, patch, post, useAdminMutation } from '../../api/admin';
import { Button, ErrorBox, Field, Input, Spinner, useSuccess } from '../../components/ui';
import PageHeader from '../../components/admin/PageHeader';

// Se guarda como 549 + número (formato de WhatsApp); en el panel se muestra y se carga sin el 549.
const localNumber = (whatsapp = '') => (whatsapp.startsWith('549') ? whatsapp.slice(3) : whatsapp);

function BranchForm({ branch }) {
  const success = useSuccess();
  const [form, setForm] = useState({ name: branch.name, address: branch.address, whatsapp: localNumber(branch.whatsapp) });
  useEffect(() => setForm({ name: branch.name, address: branch.address, whatsapp: localNumber(branch.whatsapp) }), [branch]);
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
      <Field label="Dirección" error={errs.address}>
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
      {save.isError && !Object.keys(errs).length && <ErrorBox>{errorMessage(save.error)}</ErrorBox>}
      <div className="pt-1">
        <Button type="submit" size="sm" loading={save.isPending}>
          Guardar
        </Button>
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
        <Button type="submit" size="sm" loading={save.isPending}>
          Cambiar contraseña
        </Button>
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
