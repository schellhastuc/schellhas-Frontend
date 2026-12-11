import { Button } from '../../components/ui';

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <p className="font-serif text-2xl italic text-brand">Ups</p>
      <h1 className="mt-1 text-2xl font-semibold">No encontramos esta página</h1>
      <Button to="/" className="mt-6">
        Ir al inicio
      </Button>
    </div>
  );
}
