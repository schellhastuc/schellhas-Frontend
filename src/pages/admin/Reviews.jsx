import { useState } from 'react';
import { Copy } from 'lucide-react';
import { errorMessage } from '../../api/client';
import { patch, post, useAdminList, useAdminMutation } from '../../api/admin';
import { Badge, Button, Empty, ErrorBox, Field, Input, Segmented, Spinner, Stars, Toggle, useToast } from '../../components/ui';
import { WhatsAppIcon } from '../../components/icons';
import PageHeader from '../../components/admin/PageHeader';
import { decimal, timeAgo } from '../../lib/format';

function InviteCard() {
  const toast = useToast();
  const [name, setName] = useState('');
  const [invite, setInvite] = useState(null);
  const create = useAdminMutation((customerName) => post('/admin/reviews/invites', { customerName }), []);

  // El link es de un solo uso: se genera recién al enviar/copiar, y se reutiliza si no cambió el nombre.
  const ensureInvite = async () => {
    if (invite && invite.customerName === name.trim()) return invite;
    const created = await create.mutateAsync(name.trim());
    setInvite(created);
    return created;
  };

  const previewMessage = `Hola ${name.trim().split(' ')[0] || '…'}! Gracias por elegir Ópticas Schellhas. ¿Nos contás cómo te atendimos? Te lleva 1 minuto: ${invite && invite.customerName === name.trim() ? invite.link : '[link]'}`;

  const sendWhatsApp = async () => {
    // Se abre la ventana antes del pedido para que el navegador no la bloquee.
    const win = window.open('', '_blank');
    try {
      const inv = await ensureInvite();
      // Sin número: WhatsApp le deja elegir el contacto a quien lo envía.
      win.location.href = `https://wa.me/?text=${encodeURIComponent(inv.message)}`;
    } catch (e) {
      win?.close();
      toast(errorMessage(e), 'error');
    }
  };

  const copyLink = async () => {
    try {
      const inv = await ensureInvite();
      await navigator.clipboard.writeText(inv.link);
      toast('Link copiado');
    } catch (e) {
      toast(errorMessage(e, 'No se pudo copiar'), 'error');
    }
  };

  return (
    <div className="card mb-4 grid gap-3 p-4 sm:p-5 md:grid-cols-[1fr_1.4fr] [&_input]:h-9 [&_input]:text-sm [&_label]:mb-1">
      <div>
        <h2 className="mb-2 text-lg font-semibold">Pedir una opinión</h2>
        <Field label="Nombre del cliente" hint="Se genera un link que sirve una sola vez, así nadie puede dejar opiniones falsas." htmlFor="cn">
          <Input id="cn" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Laura" maxLength={60} />
        </Field>
      </div>
      <div>
        <p className="mb-1 text-sm font-semibold">Mensaje que se envía</p>
        <div className="rounded-xl bg-neutral-200/60 p-3 text-sm leading-relaxed">{previewMessage}</div>
        {create.isError && (
          <div className="mt-2">
            <ErrorBox>{errorMessage(create.error)}</ErrorBox>
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={sendWhatsApp} disabled={!name.trim()} loading={create.isPending}>
            <WhatsAppIcon size={16} /> Enviar por WhatsApp
          </Button>
          <Button variant="secondary" size="sm" onClick={copyLink} disabled={!name.trim()}>
            <Copy size={15} /> Copiar link
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function Reviews() {
  const toast = useToast();
  const [tab, setTab] = useState('ALL');
  const { data, isLoading } = useAdminList('reviews', '/admin/reviews', { status: tab === 'ALL' ? undefined : tab });
  const setStatus = useAdminMutation(({ id, status }) => patch(`/admin/reviews/${id}`, { status }), ['reviews']);
  const counts = data?.counts || {};

  return (
    <>
      <PageHeader
        title="Opiniones"
        subtitle={data ? `${counts.ALL} opiniones recibidas · ${counts.PUBLISHED} publicadas` : ' '}
      />
      <InviteCard />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'ALL', label: `Todas (${counts.ALL ?? 0})` },
            { value: 'NEW', label: `Nuevas (${counts.NEW ?? 0})` },
            { value: 'PUBLISHED', label: `Publicadas (${counts.PUBLISHED ?? 0})` },
            { value: 'HIDDEN', label: `Ocultas (${counts.HIDDEN ?? 0})` },
          ]}
        />
        {/* Promedio de todas las opiniones recibidas */}
        <div className="flex items-center gap-2.5">
          <span className="text-2xl font-semibold">{data?.average ? decimal(data.average) : '—'}</span>
          <span>
            <Stars value={data?.average || 0} size={16} />
            <span className="block text-xs text-muted">{data?.average ? `Promedio de ${counts.ALL} ${counts.ALL === 1 ? 'opinión' : 'opiniones'}` : 'Sin opiniones todavía'}</span>
          </span>
        </div>
      </div>

      {isLoading ? (
        <Spinner />
      ) : !data?.items.length ? (
        <div className="card">
          <Empty>No hay opiniones.</Empty>
        </div>
      ) : (
        <div className="space-y-2">
          {data.items.map((r) => {
            const published = r.status === 'PUBLISHED';
            return (
              <div key={r.id} className="card flex flex-wrap items-center gap-3 p-4 sm:p-5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Stars value={r.rating} />
                    <b className="ml-1 text-sm" title={r.fullName}>
                      {r.displayName}
                    </b>
                    <span className="text-xs text-muted">{timeAgo(r.createdAt)}</span>
                    {r.status === 'NEW' && <Badge variant="brand">Nueva</Badge>}
                  </div>
                  <p className="mt-1.5 text-[15px]">{r.text}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm ${published ? 'font-semibold' : 'text-muted'}`}>
                    {published ? 'Se ve en la página' : r.status === 'NEW' ? 'Sin revisar' : 'Oculta'}
                  </span>
                  <Toggle
                    checked={published}
                    onChange={(v) => setStatus.mutate({ id: r.id, status: v ? 'PUBLISHED' : 'HIDDEN' }, { onError: (e) => toast(errorMessage(e), 'error') })}
                    label="Mostrar en la página"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
      <p className="mt-4 text-xs text-muted">Podés mostrar u ocultar cada opinión, pero no cambiar lo que escribió el cliente.</p>
    </>
  );
}
