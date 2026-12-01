import { useState } from 'react';
import { mediaCandidates } from '../../lib/media';

// Prueba extensiones sucesivas si la imagen no carga (el nombre en el catálogo puede ir sin extensión).
export default function SmartImg({ folder, name, alt, className = '', lazy = true }) {
  const urls = mediaCandidates(folder, name);
  const [i, setI] = useState(0);
  if (i >= urls.length)
    return <div role="img" aria-label={alt} className={`grid place-items-center bg-slate-800 text-xs text-slate-500 ${className}`}>Sin imagen</div>;
  return (
    <img src={urls[i]} alt={alt} loading={lazy ? 'lazy' : 'eager'} decoding="async"
      onError={() => setI((n) => n + 1)} className={className} />
  );
}
