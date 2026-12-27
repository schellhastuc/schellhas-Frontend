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
      <h1 className="text-xl font-semibold tracking-tight sm:text-[26px]">Servicios</h1>
      <p className="mt-1.5 text-sm text-ink/70">
        Ofrecemos soluciones de mantenimiento y reparación de tus anteojos. Te atendemos en el centro y en Yerba Buena. Consultanos por WhatsApp y te respondemos en el horario de atención.
      </p>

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
                <h2 className="text-xl font-semibold tracking-tight">{s.title}</h2>
                {s.tag && (
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
                    <ServiceIcon name={s.icon} size={13} /> {s.tag}
                  </span>
                )}
                {s.description && <p className="mt-3 text-[15px]">{s.description}</p>}
              </div>
              <div className="flex flex-col justify-center gap-4 border-line md:border-l md:py-2 md:pl-5">
                <Button pill onClick={() => openWhatsApp({ message: `Hola! Quiero consultar por el servicio de ${s.title}.`, itemName: `Servicio: ${s.title}`, origin: 'servicios' })}>
                  <WhatsAppIcon size={16} /> Consultar por WhatsApp
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
