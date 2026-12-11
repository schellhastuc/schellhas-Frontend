import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import { errorMessage, fieldErrors, get, post } from '../../api/client';
import { Button, ErrorBox, Field, Input, Spinner, Textarea } from '../../components/ui';
import Logo from '../../components/Logo';

const LABELS = ['', 'Mala', 'Regular', 'Buena', 'Muy buena', '¡Excelente!'];

const displayName = (full) => {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return parts[0] || '';
  return `${parts[0]} ${parts.at(-1)[0].toUpperCase()}.`;
};

export default function ReviewForm() {
  const { token } = useParams();
  const invite = useQuery({ queryKey: ['invite', token], queryFn: () => get(`/public/review-invites/${token}`), retry: false });
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState('');
  const [fullName, setFullName] = useState('');
  const [consent, setConsent] = useState(true);
  const [nameTouched, setNameTouched] = useState(false);

  const name = nameTouched ? fullName : fullName || invite.data?.customerName || '';
  const send = useMutation({ mutationFn: () => post(`/public/review-invites/${token}`, { rating, text, fullName: name, consent }) });
  const errs = fieldErrors(send.error);

  const shell = (children) => (
    <div className="mx-auto flex min-h-screen max-w-md flex-col px-6 py-10">
      <div className="mb-8 flex justify-center">
        <Logo className="h-16" />
      </div>
      {children}
    </div>
  );

  if (invite.isLoading) return shell(<Spinner />);
  if (invite.isError) {
    return shell(
      <div className="text-center">
        <h1 className="text-2xl font-semibold">{errorMessage(invite.error, 'Este link no es válido')}</h1>
        <p className="mt-2 text-muted">Si creés que es un error, escribinos por WhatsApp.</p>
      </div>,
    );
  }
  if (send.isSuccess) {
    return shell(
      <div className="text-center">
        <h1 className="text-2xl font-semibold">¡Gracias, {name.split(' ')[0]}!</h1>
        <p className="mt-3 text-muted">Recibimos tu opinión. Nos ayuda mucho a seguir mejorando.</p>
      </div>,
    );
  }

  const firstName = invite.data.customerName.split(' ')[0];
  const shown = hover || rating;

  return shell(
    <form
      className="flex flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        send.mutate();
      }}
    >
      <h1 className="text-center text-2xl font-semibold leading-tight">Hola {firstName}, ¿cómo te atendimos?</h1>
      <p className="mt-2 text-center text-muted">Tu opinión nos ayuda a mejorar.</p>

      <fieldset className="mt-8">
        <legend className="sr-only">Tu puntuación</legend>
        <div className="flex justify-center gap-3" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((i) => (
            <button key={i} type="button" onClick={() => setRating(i)} onMouseEnter={() => setHover(i)} aria-label={`${i} estrellas`} aria-pressed={rating === i} className="text-brand transition active:scale-90">
              <Star size={42} fill={i <= shown ? 'currentColor' : 'none'} strokeWidth={1.5} />
            </button>
          ))}
        </div>
        <p className="mt-3 h-6 text-center font-semibold text-muted">{LABELS[shown]}</p>
        {errs.rating && <p className="text-center text-xs text-brand">{errs.rating[0]}</p>}
      </fieldset>

      <Field label="Contanos tu experiencia" error={errs.text} className="mt-6" htmlFor="text">
        <Textarea id="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="¿Qué te gustó? ¿Qué podemos mejorar?" rows={4} maxLength={1000} required />
      </Field>
      <Field label="Tu nombre" error={errs.fullName} hint={name ? `En la página se muestra solo “${displayName(name)}”` : undefined} className="mt-5" htmlFor="name">
        <Input
          id="name"
          value={name}
          onChange={(e) => {
            setNameTouched(true);
            setFullName(e.target.value);
          }}
          required
        />
      </Field>
      <label className="mt-5 flex cursor-pointer gap-3 text-[15px]">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-6 shrink-0 accent-brand" />
        Acepto que mi opinión se publique en la página de Ópticas Schellhas.
      </label>
      {errs.consent && <p className="mt-1 text-xs text-brand">{errs.consent[0]}</p>}

      {send.isError && !Object.keys(errs).length && (
        <div className="mt-4">
          <ErrorBox>{errorMessage(send.error)}</ErrorBox>
        </div>
      )}
      <div className="mt-auto pt-10">
        <Button type="submit" size="lg" className="w-full" loading={send.isPending} disabled={!rating || !consent}>
          Enviar opinión
        </Button>
      </div>
    </form>,
  );
}
