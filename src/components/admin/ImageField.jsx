import { useEffect, useRef, useState } from 'react';
import { Button, Thumb } from '../ui';

/** Muestra la imagen actual (o la elegida) con botón para cambiarla. */
export default function ImageField({ currentUrl, file, onChange, label = 'Cambiar imagen', hint, className = 'size-24', accept = 'image/*' }) {
  const input = useRef(null);
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Thumb src={preview || currentUrl} className={`${className} rounded-xl`} />
      <Button variant="secondary" size="sm" onClick={() => input.current?.click()}>
        {label}
      </Button>
      {hint && <span className="text-xs text-muted">{hint}</span>}
      <input ref={input} type="file" accept={accept} className="hidden" onChange={(e) => onChange(e.target.files?.[0] || null)} />
    </div>
  );
}
