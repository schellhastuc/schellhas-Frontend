import { Check, Clock } from 'lucide-react';
import { usePublicServices } from '../../api/public';
import { Button, Spinner } from '../../components/ui';
import { WhatsAppIcon } from '../../components/icons';
import Breadcrumbs from '../../components/public/Breadcrumbs';
import ServiceIcon from '../../components/public/ServiceIcon';
import { useWhatsApp } from '../../context/WhatsAppContext';

export default function Services() {
  const { data: services = [], isLoading } = usePublicServices();
  const { openWhatsApp } = useWhatsApp();

  return (
    <div className="container-page pt-6">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Servicios' }]} />
      <h1 className="text-3xl font-semibold tracking-tight sm:text-[40px]">Servicios</h1>
      <p className="mt-2 max-w-xl text-ink/70">Te atendemos en el centro y en Yerba Buena. Consultanos por WhatsApp y te respondemos en el horario de atención.</p>

      {isLoading ? (
        <Spinner />
      ) : (
        <div className="mt-6 space-y-4">
          {services.map((s) => (
            <article key={s.id} id={s.slug} className="card grid scroll-mt-24 gap-5 p-4 md:grid-cols-[210px_1fr_220px] md:p-4">
              <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-xl border border-line bg-white md:aspect-auto">
                {s.imageUrl ? <img src={s.imageUrl} alt="" className="h-full w-full object-contain p-3" loading="lazy" /> : <ServiceIcon name={s.icon} size={44} className="text-neutral-300" />}
              </div>
              <div className="md:py-2">
                <h2 className="text-2xl font-semibold tracking-tight">{s.title}</h2>
                {s.tag && (
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
                    <ServiceIcon name={s.icon} size={13} /> {s.tag}
                  </span>
                )}
                {s.description && <p className="mt-3 text-[15px]">{s.description}</p>}
                {s.bullets.length > 0 && (
                  <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
                    {s.bullets.map((b) => (
                      <li key={b} className="flex gap-2">
                        <Check size={15} className="mt-0.5 shrink-0 text-brand" /> {b}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex flex-col gap-4 border-line md:border-l md:py-2 md:pl-5">
                <div>
                  <p className="text-xs text-muted">Precio</p>
                  <p className="text-lg font-semibold">{s.priceLabel}</p>
                </div>
                <Button pill onClick={() => openWhatsApp({ message: `Hola! Quiero consultar por el servicio de ${s.title}.`, itemName: `Servicio: ${s.title}`, origin: 'servicios' })}>
                  <WhatsAppIcon size={16} /> Consultar por WhatsApp
                </Button>
                {s.note && (
                  <p className="flex gap-2 text-xs text-ink/70">
                    <Clock size={14} className="mt-0.5 shrink-0 text-brand" /> {s.note}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
