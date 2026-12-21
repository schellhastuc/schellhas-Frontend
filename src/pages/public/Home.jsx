import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useBranches, useHome } from '../../api/public';
import { Spinner } from '../../components/ui';
import HeroCarousel from '../../components/public/HeroCarousel';
import ProductCard from '../../components/public/ProductCard';
import PromoCard from '../../components/public/PromoCard';
import ServiceIcon from '../../components/public/ServiceIcon';
import { AboutSummary, Faq, HowToBuy, Location, ReviewsSection, SectionHeader } from '../../components/public/Sections';

const SeeAll = ({ to, children }) => (
  <Link to={to} className="text-sm font-medium text-brand underline underline-offset-2">
    {children}
  </Link>
);

export default function Home() {
  const { data, isLoading, isError } = useHome();
  const { data: branches } = useBranches();

  if (isLoading) return <Spinner className="min-h-[60vh] items-center" />;

  return (
    <div className="space-y-[38px] pt-6 sm:space-y-[45px]">
      {isError && <p className="container-page text-center text-muted">No pudimos cargar el catálogo. Probá de nuevo en unos minutos.</p>}

      {data?.banners?.length > 0 && (
        <section className="container-page">
          <HeroCarousel banners={data.banners} />
        </section>
      )}

      {(data?.promotions?.length > 0 || data?.customPromotions?.length > 0) && (
        <section className="container-page">
          <SectionHeader title="Promociones" action={<SeeAll to="/catalogo?promo=1">Ver todas</SeeAll>} />
          {/* Primero las promociones libres, después los productos en promoción (hasta 4 en total) */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[...(data.customPromotions || []).map((p) => ({ custom: true, ...p })), ...data.promotions].slice(0, 4).map((p) =>
              p.custom ? <PromoCard key={`promo-${p.id}`} promo={p} /> : <ProductCard key={p.id} product={p} showCategory />,
            )}
          </div>
        </section>
      )}

      {data?.categories?.length > 0 && (
        <section className="container-page">
          <SectionHeader title="Categorías" />
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {data.categories.map((c) => (
              <Link key={c.id} to={`/catalogo/${c.slug}`} className="group card overflow-hidden transition hover:shadow-md">
                <div className="aspect-[2/1] overflow-hidden bg-neutral-200/70">
                  {c.imageUrl && <img src={c.imageUrl} alt="" className="size-full object-cover transition group-hover:scale-105" loading="lazy" />}
                </div>
                <div className="px-4 py-3">
                  <span className="block text-base font-semibold sm:text-lg">{c.name}</span>
                  {c.subtitle && <span className="block text-xs text-ink/70">{c.subtitle}</span>}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {data?.featured?.length > 0 && (
        <section className="container-page">
          <SectionHeader title="Destacados" action={<SeeAll to="/catalogo">Ver catálogo</SeeAll>} />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {data.featured.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} showCategory />
            ))}
          </div>
        </section>
      )}

      {data?.services?.length > 0 && (
        <section className="container-page">
          <SectionHeader title="Servicios" action={<SeeAll to="/servicios">Ver todos los servicios</SeeAll>} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.services.map((s) => (
              <Link key={s.id} to={`/servicios#${s.slug}`} className="card overflow-hidden transition hover:shadow-md">
                {/* Alto fijo para todas (rectangular), con margen blanco alrededor de la foto */}
                <div className="relative grid aspect-[15/9] place-items-center overflow-hidden border-b border-line bg-white">
                  {s.imageUrl ? <img src={s.imageUrl} alt="" className="absolute inset-3 size-[calc(100%-1.5rem)] rounded-lg object-cover" loading="lazy" /> : <ServiceIcon name={s.icon} size={40} className="text-neutral-300" />}
                </div>
                <div className="p-4">
                  <span className="mb-3 grid size-9 place-items-center rounded-lg bg-brand-soft text-brand">
                    <ServiceIcon name={s.icon} />
                  </span>
                  <h3 className="font-semibold">{s.title}</h3>
                  {(s.summary || s.description) && <p className="mt-1 text-sm text-ink/70">{s.summary || s.description}</p>}
                  <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand">
                    Ver más <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <AboutSummary photoUrl={data?.banners?.[0]?.imageUrl} />
      <HowToBuy />
      <Faq />
      <ReviewsSection reviews={data?.reviews} summary={data?.reviewSummary} />
      <Location branches={branches} />
    </div>
  );
}
