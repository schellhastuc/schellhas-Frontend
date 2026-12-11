import Breadcrumbs from '../../components/public/Breadcrumbs';
import { AboutFull } from '../../components/public/Sections';

export default function About() {
  return (
    <div className="container-page pt-6">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Quiénes somos' }]} />
      <p className="font-serif text-lg italic text-brand">Quiénes somos</p>
      <h1 className="mt-1 text-xl font-semibold tracking-tight sm:text-[26px]">140 años cuidando la mirada.</h1>

      <div className="mt-6">
        <AboutFull />
      </div>
    </div>
  );
}
