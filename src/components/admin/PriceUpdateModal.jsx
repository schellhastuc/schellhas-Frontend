import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { errorMessage } from '../../api/client';
import { post, useAdminMutation, useCategories } from '../../api/admin';
import { Button, ErrorBox, Field, Input, Modal, Select, useToast } from '../ui';
import { money } from '../../lib/format';

const PRESETS = [5, 10, 15, 20];

export default function PriceUpdateModal({ open, onClose, totalProducts }) {
  const toast = useToast();
  const { data: categories = [] } = useCategories();
  const [categoryId, setCategoryId] = useState('');
  const [percent, setPercent] = useState(10);
  const [custom, setCustom] = useState('');

  useEffect(() => {
    if (open) {
      setPercent(10);
      setCustom('');
      setCategoryId('');
    }
  }, [open]);

  const value = custom !== '' ? Number(custom.replace(',', '.')) : percent;
  const valid = Number.isFinite(value) && value !== 0 && value >= -50 && value <= 100;
  const body = { percent: value, categoryId: categoryId ? Number(categoryId) : null };

  const preview = useQuery({
    queryKey: ['price-preview', body],
    queryFn: () => post('/admin/prices/preview', body),
    enabled: open && valid,
    placeholderData: (prev) => prev,
  });

  const apply = useAdminMutation(() => post('/admin/prices/apply', body), ['products', 'promotions']);
  const sign = value > 0 ? '+' : '';

  const submit = () => {
    const scope = categoryId ? `los productos de "${categories.find((c) => c.id === Number(categoryId))?.name}"` : 'todos los productos';
    // eslint-disable-next-line no-alert
    if (!window.confirm(`¿Cambiar ${sign}${value}% el precio de ${scope}? Esta acción no se puede deshacer automáticamente.`)) return;
    apply.mutate(undefined, {
      onSuccess: (r) => {
        toast(`Listo: se actualizaron ${r.updated} precios`);
        onClose();
      },
    });
  };

  return (
    <Modal open={open} onClose={onClose} title="Actualizar precios" subtitle="Cambiá todos los precios de una vez, por porcentaje.">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Aplicar a">
          <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Todos los productos{totalProducts != null ? ` (${totalProducts})` : ''}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.productCount})
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Aumento">
          <div className="grid grid-cols-4 gap-2">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setPercent(p);
                  setCustom('');
                }}
                className={`h-11 rounded-xl border text-[15px] font-semibold transition ${custom === '' && percent === p ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:bg-paper'}`}
              >
                +{p}%
              </button>
            ))}
          </div>
        </Field>
      </div>
      <div className="mt-3 flex items-center gap-2 text-sm text-muted">
        Otro porcentaje:
        <Input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Ej: 7,5 o -10" className="!h-9 w-32" inputMode="decimal" />
        %
      </div>

      <div className="mt-6 rounded-2xl bg-paper p-5">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted">Así quedarían, por ejemplo</p>
        {!valid && <p className="text-sm text-brand">Ingresá un porcentaje entre -50 y 100.</p>}
        {valid && preview.data?.examples.length === 0 && <p className="text-sm text-muted">No hay productos con precio en esta selección.</p>}
        {valid &&
          preview.data?.examples.map((e) => (
            <div key={e.id} className="flex items-center justify-between gap-4 py-1 text-[15px]">
              <span className="truncate">{e.name}</span>
              <span className="flex shrink-0 items-center gap-1.5">
                <span className="text-muted">{money(e.before)}</span>
                <ArrowRight size={14} />
                <b>{money(e.after)}</b>
              </span>
            </div>
          ))}
        {valid && preview.data && <p className="mt-2 text-xs text-muted">Se van a actualizar {preview.data.count} productos. Los precios se redondean a $100.</p>}
      </div>

      {apply.isError && (
        <div className="mt-4">
          <ErrorBox>{errorMessage(apply.error)}</ErrorBox>
        </div>
      )}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" size="lg" onClick={onClose}>
          Cancelar
        </Button>
        <Button size="lg" onClick={submit} disabled={!valid || !preview.data?.count} loading={apply.isPending}>
          Aplicar {sign}
          {value}%
        </Button>
      </div>
    </Modal>
  );
}
