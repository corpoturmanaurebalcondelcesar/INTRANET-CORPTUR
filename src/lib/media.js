// Rutas de medios compatibles con GitHub Pages (base de Vite) y nombres con espacios/tildes.
const BASE = import.meta.env.BASE_URL ?? '/';
export const EXTS = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'PNG'];
const hasExt = (n) => /\.[a-z0-9]{3,4}$/i.test(n);

/** Devuelve candidatos de URL: si el nombre ya trae extensión, uno solo; si no, uno por extensión. */
export const mediaCandidates = (folder, name) => {
  const path = [folder, name].filter(Boolean).join('/');
  const urls = hasExt(name) ? [path] : EXTS.map((e) => `${path}.${e}`);
  return urls.map((p) => encodeURI(`${BASE}Fotos/${p}`));
};
export const mediaUrl = (folder, file) => encodeURI(`${BASE}Fotos/${[folder, file].filter(Boolean).join('/')}`);
