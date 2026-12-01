import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SLIDES } from '../config/slides';
import { foto } from '../lib/fotos';

const pad = (n) => String(n).padStart(2, '0');

function Img({ s, className, eager }) {
  const [src, setSrc] = useState(foto(s.foto, 1600));
  return <img src={src} onError={() => setSrc(s.respaldo)} alt="" width="1600" height="1000" loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : 'auto'} className={`bg-slate-800 object-cover ${className}`} />;
}

export default function Carrusel() {
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);
  const reduce = useReducedMotion();
  const n = SLIDES.length;
  const ir = useCallback((d) => setI((x) => (x + d + n) % n), [n]);
  useEffect(() => {
    if (pausa || reduce) return;
    const t = setInterval(() => ir(1), 6500);
    return () => clearInterval(t);
  }, [pausa, reduce, ir]);
  const s = SLIDES[i];
  const proximas = [1, 2, 3].map((d) => ({ s: SLIDES[(i + d) % n], k: (i + d) % n }));

  return (
    <section aria-roledescription="carrusel" aria-label="Principales atractivos de Manaure"
      className="relative h-[92svh] min-h-[520px] overflow-hidden bg-slate-950 text-white"
      onMouseEnter={() => setPausa(true)} onMouseLeave={() => setPausa(false)} onFocus={() => setPausa(true)} onBlur={() => setPausa(false)}
      onKeyDown={(e) => e.key === 'ArrowRight' ? ir(1) : e.key === 'ArrowLeft' && ir(-1)}>
      <AnimatePresence mode="popLayout">
        <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1, ease: 'easeOut' }}
          drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.15} onDragEnd={(_, { offset }) => Math.abs(offset.x) > 60 && ir(offset.x < 0 ? 1 : -1)}>
          <Img s={s} eager={i === 0} className="h-full w-full" />
        </motion.div>
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/40" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-8 p-6 pb-10 md:p-12 lg:flex-row lg:items-end lg:justify-between">
        <div aria-live={pausa ? 'polite' : 'off'}>
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5 }}>
              <p className="mb-1 text-emerald-300">{s.kicker}</p>
              <h1 className="font-script text-6xl leading-none drop-shadow-lg md:text-8xl">{s.titulo}</h1>
            </motion.div>
          </AnimatePresence>
          <p className="mt-4 max-w-md text-slate-200">Manaure, Balcón del Cesar: montaña, río, café y vallenato en la Serranía del Perijá.</p>
          <div className="pointer-events-auto mt-8 flex items-center gap-5">
            <span className="font-display text-3xl font-extrabold tabular-nums" aria-label={`Imagen ${i + 1} de ${n}`}>{pad(i + 1)}<span className="mx-3 inline-block h-px w-14 bg-white/50 align-middle" /><span className="text-white/50">{pad(n)}</span></span>
            <button onClick={() => ir(-1)} aria-label="Anterior" className="grid h-11 w-11 place-items-center rounded-full bg-white/20 backdrop-blur hover:bg-white/35 focus-visible:outline-2 focus-visible:outline-white"><ChevronLeft /></button>
            <button onClick={() => ir(1)} aria-label="Siguiente" className="grid h-11 w-11 place-items-center rounded-full bg-white/20 backdrop-blur hover:bg-white/35 focus-visible:outline-2 focus-visible:outline-white"><ChevronRight /></button>
          </div>
        </div>
        <ul className="pointer-events-auto hidden gap-4 lg:flex">
          {proximas.map(({ s: p, k }) => (
            <li key={k}>
              <button onClick={() => setI(k)} aria-label={`Ir a ${p.titulo}`} className="group relative block h-72 w-44 overflow-hidden rounded-md text-left focus-visible:outline-2 focus-visible:outline-white xl:w-52">
                <Img s={p} className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent" />
                <span className="absolute inset-x-3 bottom-3 font-medium">{p.titulo}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
