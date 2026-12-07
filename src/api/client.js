import axios from 'axios';

export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api`,
  withCredentials: true,
});

/** Mensaje de error legible para mostrar al usuario. */
export function errorMessage(err, fallback = 'Algo salió mal. Probá de nuevo.') {
  return err?.response?.data?.error || (err?.message === 'Network Error' ? 'No hay conexión con el servidor' : fallback);
}

export function fieldErrors(err) {
  return err?.response?.data?.details || {};
}

const data = (p) => p.then((r) => r.data);

export const get = (url, params) => data(api.get(url, { params }));
export const post = (url, body) => data(api.post(url, body));
export const patch = (url, body) => data(api.patch(url, body));
export const del = (url) => data(api.delete(url));

/** Arma un FormData con campos + archivos (los objetos/arrays van como JSON). */
export function toFormData(fields, files = {}) {
  const fd = new FormData();
  Object.entries(fields).forEach(([k, v]) => {
    if (v === undefined) return;
    if (v === null) fd.append(k, '');
    else if (typeof v === 'object') fd.append(k, JSON.stringify(v));
    else fd.append(k, String(v));
  });
  Object.entries(files).forEach(([k, f]) => {
    if (!f) return;
    (Array.isArray(f) ? f : [f]).forEach((file) => fd.append(k, file));
  });
  return fd;
}
