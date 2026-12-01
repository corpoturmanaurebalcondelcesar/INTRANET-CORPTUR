import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import SmartImg from '../ui/SmartImg';
import AudioBirdPlayer from './AudioBirdPlayer';
import { mediaUrl } from '../../lib/media';

export default function MediaGalleryModal({ item, onClose }) {
  const [i, setI] = useState(0);
  const closeRef = useRef(null);
  const n = item?.media.length ?? 0;

  useEffect(() => { setI(0); }, [item]);
  useEffect(() => {
    if (!item) return;
    const prev = document.activeElement;
    const len = item.media.length;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (len > 1 && e.key === 'ArrowRight') setI((x) => (x + 1) % len);
      if (len > 1 && e.key === 'ArrowLeft') setI((x) => (x - 1 + len) % len);
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.(); };
  }, [item, onClose]);

  const go = (d) => setI((x) => (x + d + n) % n);

  return (
    <AnimatePresence>
      {item && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/90 p-4" onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={item.title} initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
            onClick={(e) => e.stopPropagation()} className="max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-slate-900 p-4 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-emerald-300">{item.narrativeTag}</p>
                <h2 className="font-display text-2xl font-extrabold text-white">{item.title}</h2>
              </div>
              <button ref={closeRef} onClick={onClose} aria-label="Cerrar" className="rounded-full bg-slate-800 p-2 text-white hover:bg-slate-700"><X size={18} /></button>
            </div>

            {n > 0 && (
              <div className="relative mt-4 overflow-hidden rounded-xl bg-slate-950">
                <SmartImg key={`${item.id}-${i}`} folder={item.folder} name={item.media[i]} lazy={false}
                  alt={`${item.title}, foto ${i + 1} de ${n}`} className="mx-auto max-h-[60svh] w-auto object-contain" />
                {n > 1 && (<>
                  <button onClick={() => go(-1)} aria-label="Foto anterior" className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-950/70 p-2 text-white"><ChevronLeft /></button>
                  <button onClick={() => go(1)} aria-label="Foto siguiente" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-950/70 p-2 text-white"><ChevronRight /></button>
                  <p className="absolute bottom-2 right-3 rounded bg-slate-950/70 px-2 text-xs text-white" aria-live="polite">{i + 1} / {n}</p>
                </>)}
              </div>
            )}

            {n > 1 && (
              <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {item.media.map((m, k) => (
                  <li key={m} className="shrink-0">
                    <button onClick={() => setI(k)} aria-label={`Ir a la foto ${k + 1}`} aria-current={k === i}
                      className={`block h-14 w-14 overflow-hidden rounded-lg ring-2 ${k === i ? 'ring-emerald-400' : 'ring-transparent'}`}>
                      <SmartImg folder={item.folder} name={m} alt="" className="h-full w-full object-cover" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <p className="mt-4 text-slate-300">{item.shortDescription}</p>
            {item.audioSrc && <AudioBirdPlayer src={item.audioSrc} title={item.title} />}
            {item.videoSrc && <video controls preload="none" className="mt-4 w-full rounded-xl" src={mediaUrl('', item.videoSrc)} />}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
