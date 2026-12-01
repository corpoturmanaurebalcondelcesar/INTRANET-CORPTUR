import { mediaUrl } from '../../lib/media';

export default function AudioBirdPlayer({ src, title }) {
  return (
    <figure className="mt-4">
      <figcaption className="mb-1 text-sm text-slate-400">Canto: {title}</figcaption>
      <audio controls preload="none" src={mediaUrl('', src)} className="w-full">Tu navegador no soporta audio.</audio>
    </figure>
  );
}
