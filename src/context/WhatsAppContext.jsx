import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, X } from 'lucide-react';
import { get } from '../api/client';
import { trackWhatsApp } from '../lib/analytics';
import { WhatsAppIcon } from '../components/icons';

const WhatsAppContext = createContext(null);

const DEFAULT_MESSAGE = 'Hola! Quiero hacer una consulta.';

/**
 * Todos los botones de WhatsApp del sitio pasan por acá: primero se elige
 * el local (Centro o Yerba Buena) y después se abre el chat correspondiente.
 */
export function WhatsAppProvider({ children }) {
  const [request, setRequest] = useState(null);
  const { data: branches = [] } = useQuery({
    queryKey: ['public', 'branches'],
    queryFn: () => get('/public/branches'),
    staleTime: Infinity,
  });

  const openWhatsApp = useCallback((opts = {}) => {
    setRequest({ message: opts.message || DEFAULT_MESSAGE, itemName: opts.itemName, origin: opts.origin });
  }, []);

  const choose = (branch) => {
    trackWhatsApp({ itemName: request.itemName, branch: branch.key, origin: request.origin });
    const url = `https://wa.me/${branch.whatsapp}?text=${encodeURIComponent(request.message)}`;
    window.open(url, '_blank', 'noopener');
    setRequest(null);
  };

  const value = useMemo(() => ({ openWhatsApp }), [openWhatsApp]);

  return (
    <WhatsAppContext.Provider value={value}>
      {children}
      {request && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onClick={() => setRequest(null)} role="presentation">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="wa-title"
            className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-1 flex items-start justify-between gap-4">
              <h2 id="wa-title" className="text-xl font-semibold">¿Con qué local querés hablar?</h2>
              <button type="button" onClick={() => setRequest(null)} className="rounded-full p-1 text-muted hover:bg-paper" aria-label="Cerrar">
                <X size={20} />
              </button>
            </div>
            <p className="mb-5 text-sm text-muted">Te respondemos en el horario de atención.</p>
            <div className="space-y-3">
              {branches.length === 0 && <p className="text-sm text-muted">Cargando locales…</p>}
              {branches.map((b) => (
                <button
                  key={b.key}
                  type="button"
                  onClick={() => choose(b)}
                  className="flex w-full items-center gap-4 rounded-2xl border border-line p-4 text-left transition hover:border-brand hover:bg-brand-soft/40"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white">
                    <WhatsAppIcon size={22} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{b.name}</span>
                    <span className="flex items-center gap-1 text-sm text-muted">
                      <MapPin size={14} /> {b.address}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </WhatsAppContext.Provider>
  );
}

export function useWhatsApp() {
  const ctx = useContext(WhatsAppContext);
  if (!ctx) throw new Error('useWhatsApp debe usarse dentro de WhatsAppProvider');
  return ctx;
}
