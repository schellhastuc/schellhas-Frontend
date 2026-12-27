/** Logo oficial. `light` usa la versión blanca para fondos oscuros (footer, panel). */
export default function Logo({ light = false, className = 'h-11' }) {
  return (
    <img
      src={light ? '/logo-light.png' : '/logo-dark.png'}
      alt="Ópticas Schellhas, 140 años"
      width={860}
      height={291}
      className={`w-auto select-none ${className}`}
      draggable={false}
    />
  );
}
