import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CalendarClock } from 'lucide-react';
import { usePublicPromotion } from '../../api/public';
import { Badge, Button, Spinner } from '../../components/ui';
import { WhatsAppIcon } from '../../components/icons';
import Breadcrumbs from '../../components/public/Breadcrumbs';
import { PromoPrice } from '../../components/public/PromoCard';
import { useWhatsApp } from '../../context/WhatsAppContext';
import { shortDate } from '../../lib/format';
import { promoUrl } from '../../lib/site';

/** Página de una promoción libre (ej: "2x1 en lentes multifocales"). */
export default function PromoDetail() {
  const { slug } = useParams();
  const { data: promo, isLoading, isError } = usePublicPromotion(slug);
  const { openWhatsApp } = useWhatsApp();
  const [imageIdx, setImageIdx] = useState(0);

  useEffect(() => {
    setImageIdx(0);
    if (promo) document.title = `${promo.title} · Ópticas Schellhas`;
    return () => {
      document.title = 'Ópticas Schellhas · 140 años en Tucumán';
    };
  }, [promo]);

  if (isLoading) return <Spinner className="min-h-[60vh] items-center" />;
  if (isError || !promo) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="text-2xl font-semibold">Esta promoción ya no está disponible</h1>
        <Button to="/catalogo?promo=1" className="mt-6">
          Ver promociones
        </Button>
      </div>
    );
  }

  const message = `Hola! Quiero consultar por la promoción "${promo.title}".\n${promoUrl(promo.slug)}`;
  const image = promo.images[imageIdx] || promo.images[0];

  return (
    <div className="container-page pt-6">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Promociones', to: '/catalogo?promo=1' }, { label: promo.title }]} />
      <div className="grid gap-8 md:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="card relative grid aspect-[4/3] place-items-center overflow-hidden">
            {image ? <img src={image.url} alt={promo.title} className="h-full w-full object-contain" /> : <span className="text-sm text-neutral-400">Sin foto</span>}
            <div className="absolute left-3 top-3">
              <Badge variant="brand">Promo</Badge>
            </div>
          </div>
          {promo.images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {promo.images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setImageIdx(i)}
                  className={`aspect-square overflow-hidden rounded-xl border-2 bg-white ${i === imageIdx ? 'border-ink' : 'border-line'}`}
                  aria-label={`Ver foto ${i + 1}`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-muted">Promoción</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{promo.title}</h1>
          <div className="mt-2">
            <PromoPrice promo={promo} size="lg" />
          </div>
          <p className="mt-2 flex items-center gap-2 text-sm text-ink/70">
            <CalendarClock size={16} className="text-brand" /> Válida hasta el {shortDate(promo.endsAt)}
          </p>
          {/* Descripción justo debajo del precio (igual que en la página de producto) */}
          {promo.description && (
            <div className="mt-5">
              <h2 className="mb-2 text-lg font-semibold">Descripción</h2>
              <p className="whitespace-pre-line text-[15px] leading-relaxed">{promo.description}</p>
            </div>
          )}

          <Button size="lg" className="mt-6 w-full !rounded-xl" onClick={() => openWhatsApp({ message, itemName: `Promo: ${promo.title}`, origin: 'promocion' })}>
            <WhatsAppIcon size={20} /> Consultar por WhatsApp
          </Button>

        </div>
      </div>
    </div>
  );
}
