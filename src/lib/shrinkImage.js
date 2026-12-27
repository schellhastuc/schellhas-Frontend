// Achica las fotos en el navegador antes de subirlas.
// En Vercel cada envío al backend puede pesar como máximo 4,5 MB, y las fotos del celular suelen pesar más.
// Cloudinary igual las guarda a 1600 px como máximo, así que achicarlas acá no pierde calidad visible.

const MAX_SIDE = 1600;
const MAX_BYTES = 3.5 * 1024 * 1024; // margen bajo el límite de 4,5 MB
const KEEP_IF_UNDER = 1.5 * 1024 * 1024; // si ya es chica y liviana, se sube tal cual

const toBlob = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

const rename = (name, ext) => `${name.replace(/\.[^.]+$/, '') || 'foto'}.${ext}`;

export async function shrinkImage(file) {
  if (!(file instanceof Blob) || !file.type.startsWith('image/') || ['image/gif', 'image/svg+xml'].includes(file.type)) return file;

  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    return file; // formato que el navegador no puede leer: se sube como está
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= KEEP_IF_UNDER && ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    bitmap.close?.();
    return file;
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');

  // Los PNG se mantienen PNG para no perder la transparencia (ej: anteojos recortados)
  if (file.type === 'image/png') {
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const png = await toBlob(canvas, 'image/png');
    if (png && png.size <= MAX_BYTES) {
      bitmap.close?.();
      return new File([png], rename(file.name, 'png'), { type: 'image/png' });
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // Resto (o un PNG que quedó muy pesado): JPEG con fondo blanco
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  let quality = 0.85;
  let jpg = await toBlob(canvas, 'image/jpeg', quality);
  while (jpg && jpg.size > MAX_BYTES && quality > 0.5) {
    quality -= 0.1;
    jpg = await toBlob(canvas, 'image/jpeg', quality);
  }
  if (!jpg) return file;
  return new File([jpg], rename(file.name, 'jpg'), { type: 'image/jpeg' });
}
