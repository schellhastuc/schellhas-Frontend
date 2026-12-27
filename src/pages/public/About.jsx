import Breadcrumbs from '../../components/public/Breadcrumbs';
import { AboutFull } from '../../components/public/Sections';

export default function About() {
  return (
    <div className="container-page pt-6">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Quiénes somos' }]} />
      <p className="font-serif text-lg italic text-brand">Quiénes somos</p>
      <h1 className="mt-1 text-xl font-semibold tracking-tight sm:text-[26px]">Nuestra historia, nuestro compromiso.</h1>
      <p className="mt-2 text-[15px] text-ink/70">Una tradición que trasciende generaciones. Una mirada puesta en tu bienestar.</p>

      <div className="mt-6">
        <AboutFull />
      </div>
    </div>
  );
}
