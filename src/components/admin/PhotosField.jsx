import { useRef } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';

/** Fotos (productos y promociones libres). Si el ítem es nuevo, se guardan en memoria (`pending`) y se suben al crear. */
export default function Photos({ images, pending, onAdd, onRemove, onMakeMain, uploading }) {
  const input = useRef(null);
  const all = [...images.map((i) => ({ key: `s${i.id}`, url: i.url, saved: i })), ...pending.map((p) => ({ key: p.key, url: p.preview, pending: p }))];
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {all.map((img, idx) => (
          <div key={img.key} className="group relative size-20 overflow-hidden rounded-xl border border-line bg-white">
            <img src={img.url} alt="" className="h-full w-full object-contain p-1.5" />
            {idx === 0 && <span className="absolute bottom-1 left-1 rounded bg-ink px-1.5 py-0.5 text-[10px] font-medium text-white">Principal</span>}
            <div className="absolute inset-x-1 top-1 flex justify-end gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
              {idx > 0 && img.saved && (
                <button type="button" onClick={() => onMakeMain(img.saved)} className="rounded-md bg-white/95 px-1.5 py-0.5 text-[11px] font-medium shadow">
                  Principal
                </button>
              )}
              <button type="button" onClick={() => onRemove(img)} className="rounded-md bg-white/95 p-1 text-brand shadow" aria-label="Borrar foto">
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={uploading}
          className="grid size-20 place-items-center rounded-xl border-2 border-dashed border-neutral-400 text-neutral-500 hover:border-ink hover:text-ink"
          aria-label="Agregar fotos"
        >
          {uploading ? <Loader2 className="animate-spin" /> : <Plus size={22} />}
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          onAdd([...(e.target.files || [])]);
          e.target.value = '';
        }}
      />
      <p className="mt-1 text-xs text-muted">La imagen se achica sola.</p>
    </div>
  );
}
