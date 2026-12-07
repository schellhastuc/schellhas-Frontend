const ars = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });

/** 100000 -> "$ 100.000" */
export const money = (n) => (n == null ? '' : `$ ${ars.format(n)}`);

export const number = (n) => ars.format(n ?? 0);

export const decimal = (n) => (n == null ? '' : n.toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }));

/** Fecha relativa simple: "hoy", "ayer", "hace 3 días", "hace 1 mes" */
export function timeAgo(date) {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  if (days <= 0) return 'hoy';
  if (days === 1) return 'ayer';
  if (days < 7) return `hace ${days} días`;
  if (days < 30) {
    const w = Math.floor(days / 7);
    return w === 1 ? 'hace 1 semana' : `hace ${w} semanas`;
  }
  if (days < 365) {
    const m = Math.floor(days / 30);
    return m === 1 ? 'hace 1 mes' : `hace ${m} meses`;
  }
  const y = Math.floor(days / 365);
  return y === 1 ? 'hace 1 año' : `hace ${y} años`;
}

/** Date -> "dd/mm" */
export const shortDate = (d) => new Date(d).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', timeZone: 'America/Argentina/Tucuman' });

/** Date -> "YYYY-MM-DD" (en hora de Argentina), para inputs type=date */
export const inputDate = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Tucuman' });

export const AUDIENCES = [
  { value: 'MUJER', label: 'Mujer' },
  { value: 'HOMBRE', label: 'Hombre' },
  { value: 'NINOS', label: 'Niños' },
  { value: 'UNISEX', label: 'Unisex' },
];
