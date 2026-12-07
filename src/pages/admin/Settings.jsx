import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { errorMessage, fieldErrors } from '../../api/client';
import { get, patch, post, useAdminMutation } from '../../api/admin';
import { Button, ErrorBox, Field, Input, Spinner, useToast } from '../../components/ui';
import PageHeader from '../../components/admin/PageHeader';

function BranchForm({ branch }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: branch.name, address: branch.address, whatsapp: branch.whatsapp });
  useEffect(() => setForm({ name: branch.name, address: branch.address, whatsapp: branch.whatsapp }), [branch]);
  const save = useAdminMutation(() => patch(`/admin/branches/${branch.id}`, form), ['branches']);
  const errs = fieldErrors(save.error);
  return (
    <form
      className="card space-y-3 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(undefined, { onSuccess: () => toast('Local guardado') });
      }}
    >
      <Field label="Nombre del local" error={errs.name}>
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      </Field>
      <Field label="Dirección" error={errs.address}>
        <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
      </Field>
      <Field label="WhatsApp" hint="Solo números, con 549 adelante. Ej: 5493815551234" error={errs.whatsapp}>
        <Input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value.replace(/\D/g, '') })} inputMode="numeric" required />
      </Field>
      {save.isError && !Object.keys(errs).length && <ErrorBox>{errorMessage(save.error)}</ErrorBox>}
      <Button type="submit" loading={save.isPending}>
        Guardar
      </Button>
    </form>
  );
}

function PasswordForm() {
  const toast = useToast();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const save = useAdminMutation(() => post('/auth/password', form), []);
  const errs = fieldErrors(save.error);
  return (
    <form
      className="card space-y-3 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(undefined, {
          onSuccess: () => {
            toast('Contraseña cambiada');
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
      <Button type="submit" loading={save.isPending}>
        Cambiar contraseña
      </Button>
    </form>
  );
}

export default function Settings() {
  const { data: branches, isLoading } = useQuery({ queryKey: ['branches'], queryFn: () => get('/admin/branches') });
  return (
    <>
      <PageHeader title="Ajustes" subtitle="Los números de WhatsApp de cada local y tu contraseña." />
      {isLoading ? (
        <Spinner />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {branches?.map((b) => (
            <BranchForm key={b.id} branch={b} />
          ))}
        </div>
      )}
      <div className="mt-6 max-w-md">
        <PasswordForm />
      </div>
    </>
  );
}
