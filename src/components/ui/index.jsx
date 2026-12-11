import { createContext, forwardRef, useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Loader2, Star, X } from 'lucide-react';

const cx = (...c) => c.filter(Boolean).join(' ');

// ---------- Button ----------
const variants = {
  primary: 'bg-brand text-white hover:bg-brand-dark disabled:bg-brand/50',
  secondary: 'bg-white text-ink border border-line hover:bg-paper disabled:text-muted',
  dark: 'bg-ink text-white hover:bg-black',
  light: 'bg-white text-ink hover:bg-paper',
  ghost: 'text-ink hover:bg-black/5',
  danger: 'text-brand hover:bg-brand-soft',
};
const sizes = {
  sm: 'h-9 px-3 text-sm rounded-lg',
  md: 'h-11 px-4 text-sm rounded-xl',
  lg: 'h-14 px-6 text-base rounded-2xl',
};

export function Button({ variant = 'primary', size = 'md', loading, className, children, to, pill, ...props }) {
  const classes = cx(
    'inline-flex items-center justify-center gap-2 font-semibold transition whitespace-nowrap select-none',
    variants[variant],
    sizes[size],
    pill && '!rounded-full',
    className,
  );
  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={classes} disabled={loading || props.disabled} {...props}>
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

// ---------- Toggle ----------
export function Toggle({ checked, onChange, label, disabled, className }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        'relative inline-flex h-8 w-[52px] shrink-0 items-center rounded-full transition',
        checked ? 'bg-brand' : 'bg-neutral-400',
        disabled && 'opacity-50',
        className,
      )}
    >
      <span className={cx('inline-block size-6 rounded-full bg-white shadow transition', checked ? 'translate-x-[24px]' : 'translate-x-[4px]')} />
    </button>
  );
}

// ---------- Badge ----------
const badgeVariants = {
  dark: 'bg-ink text-white',
  brand: 'bg-brand text-white',
  soft: 'bg-brand-soft text-brand',
  gray: 'bg-neutral-200 text-neutral-600',
};
export function Badge({ variant = 'dark', className, children }) {
  return <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold', badgeVariants[variant], className)}>{children}</span>;
}

// ---------- Segmented tabs ----------
export function Segmented({ options, value, onChange, className, size = 'md' }) {
  return (
    <div className={cx('inline-flex rounded-xl bg-neutral-200/70 p-1', className)} role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            'rounded-lg font-medium transition whitespace-nowrap',
            size === 'lg' ? 'flex-1 px-4 py-3 text-base' : 'px-3.5 py-1.5 text-sm',
            value === o.value ? 'bg-white text-ink shadow-sm' : 'text-ink/80 hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ---------- Form fields ----------
export function Field({ label, hint, error, children, className, htmlFor }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold">
          {label}
        </label>
      )}
      {children}
      {error && <p className="mt-1 text-xs font-medium text-brand">{Array.isArray(error) ? error[0] : error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

const inputBase = 'w-full rounded-xl border border-line bg-white px-3.5 text-[15px] outline-none transition placeholder:text-neutral-400 focus:border-ink/40 focus:ring-2 focus:ring-ink/5';

export const Input = forwardRef(function Input({ className, prefix, ...props }, ref) {
  if (prefix) {
    return (
      <div className={cx('flex items-center rounded-xl border border-line bg-white focus-within:border-ink/40', className)}>
        <span className="pl-3.5 text-muted">{prefix}</span>
        <input ref={ref} className="h-11 w-full bg-transparent px-2 text-[15px] outline-none" {...props} />
      </div>
    );
  }
  return <input ref={ref} className={cx(inputBase, 'h-11', className)} {...props} />;
});

export const Textarea = forwardRef(function Textarea({ className, ...props }, ref) {
  return <textarea ref={ref} className={cx(inputBase, 'min-h-24 py-3', className)} {...props} />;
});

export const Select = forwardRef(function Select({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cx(
        inputBase,
        'h-11 appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 fill=%27none%27 stroke=%27%23141414%27 stroke-width=%272%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27m6 9 6 6 6-6%27/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-10',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
});

// ---------- Modal ----------
export function Modal({ open, onClose, title, subtitle, children, className }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && !document.querySelector('[role="alertdialog"]') && onClose?.();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        className={cx('max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7', className)}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[20px] font-bold">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1 text-muted hover:bg-paper" aria-label="Cerrar">
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ---------- Stars ----------
export function Stars({ value = 0, size = 14, className }) {
  return (
    <span className={cx('inline-flex gap-0.5 text-brand', className)} aria-label={`${value} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} fill={i <= Math.round(value) ? 'currentColor' : 'none'} strokeWidth={1.8} />
      ))}
    </span>
  );
}

// ---------- Misc ----------
export function Spinner({ className }) {
  return (
    <div className={cx('flex justify-center py-16 text-muted', className)}>
      <Loader2 className="animate-spin" />
    </div>
  );
}

export function Empty({ children, className }) {
  return <div className={cx('py-14 text-center text-sm text-muted', className)}>{children}</div>;
}

export function ErrorBox({ children }) {
  return <div className="rounded-xl bg-brand-soft px-4 py-3 text-sm font-medium text-brand">{children}</div>;
}

export function Thumb({ src, alt = '', className }) {
  return (
    <div className={cx('grid shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-white', className)}>
      {src ? <img src={src} alt={alt} className="h-full w-full object-contain" loading="lazy" /> : <span className="text-[10px] text-neutral-400">Sin foto</span>}
    </div>
  );
}

// ---------- Toasts ----------
const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((message, type = 'ok') => {
    const id = Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <div key={t.id} className={cx('rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg', t.type === 'error' ? 'bg-brand' : 'bg-ink')}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

// ---------- Confirmación (reemplaza al window.confirm del navegador) ----------
const ConfirmContext = createContext(() => Promise.resolve(false));

/**
 * const confirm = useConfirm();
 * if (!(await confirm({ title: '¿Borrar?', message: '...', confirmText: 'Borrar', danger: true }))) return;
 */
export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const confirm = useCallback((options) => new Promise((resolve) => setState({ ...options, resolve })), []);
  const close = useCallback(
    (result) => {
      state?.resolve(result);
      setState(null);
    },
    [state],
  );

  useEffect(() => {
    if (!state) return undefined;
    const onKey = (e) => e.key === 'Escape' && close(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [state, close]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {state && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4" onClick={() => close(false)} role="presentation">
          <div role="alertdialog" aria-modal="true" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-7" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-[20px] font-bold">{state.title}</h2>
            {state.message && <p className="mt-2 text-[15px] text-ink/75">{state.message}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" size="sm" onClick={() => close(false)}>
                {state.cancelText || 'Cancelar'}
              </Button>
              <Button autoFocus size="sm" onClick={() => close(true)}>
                {state.confirmText || 'Confirmar'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmContext);

// ---------- Modal de éxito ----------
const SuccessContext = createContext(() => {});

/** const success = useSuccess(); success('¡Producto creado!', 'Ya está en la lista.'); Se cierra solo a los 3 segundos. */
export function SuccessProvider({ children }) {
  const [state, setState] = useState(null);
  const success = useCallback((title, message) => setState({ title, message, id: Math.random() }), []);
  const close = useCallback(() => setState(null), []);

  useEffect(() => {
    if (!state) return undefined;
    const t = setTimeout(close, 3000);
    const onKey = (e) => (e.key === 'Escape' || e.key === 'Enter') && close();
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
    };
  }, [state, close]);

  return (
    <SuccessContext.Provider value={success}>
      {children}
      {state && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/40 p-4" onClick={close} role="presentation">
          <div role="alertdialog" aria-modal="true" className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl sm:p-7" onClick={(e) => e.stopPropagation()}>
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-100 text-emerald-700">
              <Check size={24} strokeWidth={2.5} />
            </span>
            <h2 className="mt-3 text-[20px] font-bold">{state.title}</h2>
            {state.message && <p className="mt-1.5 text-[15px] text-ink/75">{state.message}</p>}
            <Button size="sm" className="mt-5 min-w-28" onClick={close}>
              Listo
            </Button>
          </div>
        </div>
      )}
    </SuccessContext.Provider>
  );
}

export const useSuccess = () => useContext(SuccessContext);
