// Imágenes: nombre de archivo local (Fotos_PW exportadas a /public/fotos/), URL normal o enlace/ID de Drive.
const ENV = import.meta.env ?? {};
const BASE = ENV.VITE_FOTOS_BASE ?? `${ENV.BASE_URL ?? '/'}fotos/`;

export const unsplash = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

// Extrae el ID de cualquier formato de enlace de Drive (file/d/ID, open?id=, uc?id=, thumbnail?id=, lh3 /d/ID) o de un ID suelto.
export const driveId = (ref = '') => {
  const s = String(ref).trim();
  if (/^[\w-]{25,}$/.test(s)) return s;
  if (!/(drive|docs)\.google\.com|googleusercontent\.com/.test(s)) return null;
  return (s.match(/\/d\/([\w-]{20,})/) || s.match(/[?&]id=([\w-]{20,})/))?.[1] ?? null;
};

// Principal: lh3 permite elegir ancho. El archivo debe estar compartido como "Cualquier persona con el enlace".
export const foto = (ref, w = 1200) => {
  if (!ref) return '';
  const id = driveId(ref);
  if (id) return `https://lh3.googleusercontent.com/d/${id}=w${w}`;
  return /^https?:/.test(ref) ? ref : `${BASE}${ref}`;
};
// Respaldo si lh3 falla.
export const fotoAlt = (ref, w = 1200) => {
  const id = driveId(ref);
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w${w}` : '';
};
