import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Store, Truck } from 'lucide-react';
import { usePublicProduct } from '../../api/public';
import { Badge, Button, Spinner } from '../../components/ui';
import { WhatsAppIcon } from '../../components/icons';
import Breadcrumbs from '../../components/public/Breadcrumbs';
import ProductCard, { PriceLine } from '../../components/public/ProductCard';
import { SectionHeader } from '../../components/public/Sections';
import { useWhatsApp } from '../../context/WhatsAppContext';
import { trackProductView } from '../../lib/analytics';
import { productUrl } from '../../lib/site';

export default function ProductDetail() {
  const { slug } = useParams();
  const { data, isLoading, isError } = usePublicProduct(slug);
  const { openWhatsApp } = useWhatsApp();
  const [imageIdx, setImageIdx] = useState(0);
  const product = data?.product;

  useEffect(() => {
    setImageIdx(0);
    if (product) {
      document.title = `${product.name} · Ópticas Schellhas`;
      trackProductView(product);
    }
    return () => {
      document.title = 'Ópticas Schellhas · 140 años en Tucumán';
    };
  }, [product]);

  if (isLoading) return <Spinner className="min-h-[60vh] items-center" />;
  if (isError || !product) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="text-2xl font-semibold">No encontramos este producto</h1>
        <Button to="/catalogo" className="mt-6">
          Ver catálogo
        </Button>
      </div>
    );
  }

  const message = `Hola! Quiero consultar por ${product.name}.\n${productUrl(product.slug)}`;
  const image = product.images[imageIdx] || product.images[0];

  return (
    <div className="container-page pt-6">
      <Breadcrumbs
        items={[
          { label: 'Inicio', to: '/' },
          ...(product.category ? [{ label: product.category.name, to: `/catalogo/${product.category.slug}` }] : []),
          { label: product.name },
        ]}
      />
      <div className="grid gap-8 md:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="card relative grid aspect-[4/3] place-items-center overflow-hidden">
            {image ? <img src={image.url} alt={product.name} className="h-full w-full object-contain p-6" /> : <span className="text-sm text-neutral-400">Sin foto</span>}
            <div className="absolute left-3 top-3 flex gap-1.5">
              {product.discount ? <Badge variant="brand">-{product.discount}%</Badge> : null}
              {!product.inStock && <Badge>Sin stock</Badge>}
            </div>
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {product.images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setImageIdx(i)}
                  className={`aspect-square overflow-hidden rounded-xl border-2 bg-white ${i === imageIdx ? 'border-ink' : 'border-line'}`}
                  aria-label={`Ver foto ${i + 1}`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-contain p-2" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-muted">
            {[product.category?.name, product.brand].filter(Boolean).join(' · ')}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{product.name}</h1>
          <div className="mt-2">
            <PriceLine product={product} size="lg" />
          </div>
          {!product.inStock && <p className="mt-2 text-sm font-medium text-brand">Sin stock por ahora: consultanos y te avisamos cuándo entra.</p>}

          <Button
            size="lg"
            className="mt-6 w-full !rounded-xl"
            onClick={() => openWhatsApp({ message, itemName: product.name, origin: 'ficha_producto' })}
          >
            <WhatsAppIcon size={20} /> Consultar por WhatsApp
          </Button>
          <div className="mt-4 rounded-xl bg-neutral-200/60 p-3 text-sm">
            <b>El mensaje llega así:</b>
            <p className="mt-0.5">
              “Hola! Quiero consultar por <b>{product.name}</b>. {productUrl(product.slug)}”
            </p>
          </div>

          <hr className="my-6 border-line" />
          {product.description && (
            <>
              <h2 className="mb-2 text-lg font-semibold">Descripción</h2>
              <p className="whitespace-pre-line text-[15px] leading-relaxed">{product.description}</p>
            </>
          )}
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <span className="flex items-center gap-2">
              <Truck size={16} /> Consultá envíos
            </span>
            <span className="flex items-center gap-2">
              <Store size={16} /> Retiro en el local
            </span>
          </div>
        </div>
      </div>

      {data.related.length > 0 && (
        <section className="mt-16">
          <SectionHeader title="También te puede gustar" />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {data.related.map((p) => (
              <ProductCard key={p.id} product={p} showBrand={false} />
            ))}
          </div>
        </section>
      )}
      <p className="mt-10 text-center text-sm">
        <Link to="/catalogo" className="text-brand underline underline-offset-2">
          Volver al catálogo
        </Link>
      </p>
    </div>
  );
}
