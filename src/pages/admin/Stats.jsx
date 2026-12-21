import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, RefreshCw } from 'lucide-react';
import { errorMessage, get } from '../../api/client';
import { Segmented, Spinner } from '../../components/ui';
import PageHeader from '../../components/admin/PageHeader';
import { number } from '../../lib/format';

const RANGES = [
  { value: '7d', label: '7 días' },
  { value: '30d', label: '30 días' },
  { value: 'mes', label: 'Este mes' },
];
const RANGE_TEXT = { '7d': 'últimos 7 días', '30d': 'últimos 30 días', mes: 'este mes' };

function Change({ value }) {
  if (value == null) return <span className="text-xs text-muted">Sin datos del período anterior</span>;
  const up = value >= 0;
  return (
    <span className="flex items-center gap-1 text-xs font-medium">
      {up ? <ArrowUp size={12} /> : <ArrowDown size={12} />} {Math.abs(value)}% vs. período anterior
    </span>
  );
}

function StatCard({ label, value, footer }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-ink/80">{label}</p>
      <p className="mt-1 text-4xl font-semibold tracking-tight">{value}</p>
      <div className="mt-1.5">{footer}</div>
    </div>
  );
}

const dayLabel = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' });

/** Barras verticales: una serie, hoy resaltado. Tooltip por barra (mouse, dedo o teclado). */
function DailyChart({ data }) {
  const [active, setActive] = useState(null);
  const [showTable, setShowTable] = useState(false);
  const max = Math.max(1, ...data.map((d) => d.visits));
  const hovered = active != null ? data[active] : null;

  return (
    <div className="card p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">Visitas por día</h2>
        <span className="text-xs text-muted">Pasá el dedo o el mouse por una barra para ver el número</span>
      </div>
      <div className="relative h-48" onMouseLeave={() => setActive(null)}>
        {hovered && (
          <div
            className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-ink px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow"
            style={{ left: `${((active + 0.5) / data.length) * 100}%` }}
          >
            <b>{number(hovered.visits)}</b> visitas · {dayLabel(hovered.date)}
          </div>
        )}
        <div className="flex h-full items-end gap-[2px] border-b border-line" role="list" aria-label="Visitas por día">
          {data.map((d, i) => {
            const isToday = i === data.length - 1;
            return (
              <button
                key={d.date}
                type="button"
                role="listitem"
                className="group flex h-full flex-1 items-end focus:outline-none"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onTouchStart={() => setActive(i)}
                aria-label={`${dayLabel(d.date)}: ${d.visits} visitas`}
              >
                <span
                  className={`block w-full rounded-t-[4px] transition ${isToday ? 'bg-brand' : 'bg-neutral-300'} ${active === i ? (isToday ? 'bg-brand-dark' : '!bg-neutral-500') : ''} group-focus-visible:ring-2 group-focus-visible:ring-ink`}
                  style={{ height: `${Math.max(1, (d.visits / max) * 100)}%` }}
                />
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted">
        <span>Hace {data.length} días</span>
        <button type="button" className="underline underline-offset-2" onClick={() => setShowTable(!showTable)}>
          {showTable ? 'Ocultar tabla' : 'Ver como tabla'}
        </button>
        <span>Hoy</span>
      </div>
      {showTable && (
        <table className="mt-3 w-full text-sm">
          <thead className="text-left text-xs text-muted">
            <tr>
              <th className="py-1 font-medium">Día</th>
              <th className="py-1 text-right font-medium">Visitas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {[...data].reverse().map((d) => (
              <tr key={d.date}>
                <td className="py-1">{dayLabel(d.date)}</td>
                <td className="py-1 text-right tabular-nums">{number(d.visits)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/** Barras horizontales con etiqueta y valor (valor en texto, no en color). */
function BarList({ title, rows, format = number, empty }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="card p-5">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {!rows.length ? (
        <p className="py-6 text-center text-sm text-muted">{empty}</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.label}>
              <div className="mb-1 flex justify-between gap-3 text-sm">
                <span className="truncate">{r.label}</span>
                <b className="tabular-nums">{format(r.value)}</b>
              </div>
              <div className="h-1.5 rounded-full bg-neutral-200">
                <div className="h-full rounded-full bg-brand" style={{ width: `${(r.value / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Stats() {
  const [range, setRange] = useState('30d');
  const qc = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['stats', range],
    queryFn: () => get('/admin/stats', { range }),
    retry: false,
    staleTime: 10 * 60_000,
  });
  // "Actualizar" le pide al servidor que vuelva a consultar Google Analytics (saltea la cache de 1 h)
  const reload = async () => {
    if (isError) return refetch();
    setRefreshing(true);
    try {
      qc.setQueryData(['stats', range], await get('/admin/stats', { range, refresh: '1' }));
    } catch {
      refetch();
    } finally {
      setRefreshing(false);
    }
  };
  const updatedAt = data?.updatedAt ? new Date(data.updatedAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : null;

  return (
    <>
      <PageHeader title="Estadísticas" subtitle={`Cómo le va a tu página · ${RANGE_TEXT[range]}`} actions={<Segmented options={RANGES} value={range} onChange={setRange} />} />

      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <div className="card p-8 text-center">
          <p className="font-semibold">No pudimos mostrar las estadísticas</p>
          <p className="mx-auto mt-1 max-w-lg text-sm text-muted">{errorMessage(error)}</p>
        </div>
      ) : (
        <div className={`space-y-4 ${isFetching || refreshing ? 'opacity-70' : ''}`}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Visitas" value={number(data.cards.visits.value)} footer={<Change value={data.cards.visits.change} />} />
            <StatCard label="Consultas por WhatsApp" value={number(data.cards.whatsapp.value)} footer={<Change value={data.cards.whatsapp.change} />} />
            <StatCard label="Productos vistos" value={number(data.cards.productsViewed.value)} footer={<Change value={data.cards.productsViewed.change} />} />
            <StatCard label="Desde el celular" value={`${data.cards.mobilePercent}%`} footer={<span className="text-xs">del total de visitas</span>} />
          </div>
          <DailyChart data={data.perDay} />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <BarList
              title="Más consultados por WhatsApp"
              rows={(data.topProducts || []).map((p) => ({ label: p.name, value: p.count }))}
              empty={data.topProducts === null ? 'Falta registrar la dimensión "item_name" en Google Analytics.' : 'Todavía no hay consultas en este período.'}
            />
            <BarList
              title="Consultas por local"
              rows={(data.byBranch || []).map((b) => ({ label: b.name, value: b.count }))}
              empty={data.byBranch === null ? 'Falta registrar la dimensión "branch" en Google Analytics.' : 'Todavía no hay consultas en este período.'}
            />
            <BarList title="De dónde llegan" rows={data.sources.map((s) => ({ label: s.label, value: s.percent }))} format={(v) => `${v}%`} empty="Todavía no hay visitas en este período." />
          </div>
        </div>
      )}
      <p className="mt-4 flex items-center gap-2 text-xs text-muted">
        Datos de Google Analytics (pueden tardar unas horas en aparecer).{updatedAt && ` Última consulta: ${updatedAt} h.`}
        <button type="button" onClick={reload} disabled={refreshing} className="inline-flex items-center gap-1 underline underline-offset-2" aria-label="Actualizar">
          <RefreshCw size={11} className={refreshing ? 'animate-spin' : ''} /> Actualizar
        </button>
      </p>
    </>
  );
}
