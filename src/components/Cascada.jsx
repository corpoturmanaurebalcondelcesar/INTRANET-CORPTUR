import { useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BedDouble, ChevronDown, Clock, Coffee, Compass, Globe, MessageCircle, Mountain, Music, Trees, Users, UtensilsCrossed, Waves, Zap } from 'lucide-react';
import { Facebook, Instagram } from './Marcas';
import { slug } from '../lib/sheets';
import { foto, fotoAlt } from '../lib/fotos';

const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const WA = import.meta.env.VITE_WHATSAPP ?? '';
const enlace = (u) => (u && !/^https?:/.test(u) ? `https://${u.replace(/^@/, 'instagram.com/')}` : u);
const aparece = (d = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.5, delay: d, ease: 'easeOut' } });

// Categorías fijas (orden del acordeón). `claves`: fragmentos del valor de la columna "Categoría" que caen aquí.
const CATEGORIAS = [
  { id: 'aventura', nombre: 'Aventura', ejemplos: 'Cuatrimoto, parapente, trekking y otros', Icon: Zap, claves: ['aventura', 'senderismo', 'trekking', 'trekin', 'cuatrimoto', 'parapente', 'extremo'] },
  { id: 'ecoturismo', nombre: 'Ecoturismo', ejemplos: 'Reservas, glampings y otros', Icon: Trees, claves: ['ecoturismo', 'reserva', 'glamping', 'naturaleza'] },
  { id: 'agroturismo', nombre: 'Agroturismo', ejemplos: 'Fincas cafeteras y otros', Icon: Coffee, claves: ['agroturismo', 'cafetero', 'cafe', 'finca', 'agro'] },
  { id: 'gastronomico', nombre: 'Turismo gastronómico', ejemplos: 'Restaurantes, bares y otros', Icon: UtensilsCrossed, claves: ['gastronom', 'restaurante'] },
  { id: 'alojamiento', nombre: 'Alojamiento', ejemplos: 'Hoteles, hostales y otros', Icon: BedDouble, claves: ['alojamiento', 'hospedaje', 'hotel', 'hostal'] },
];
const ICONOS_EXTRA = { rio: Waves, cultural: Music, montana: Mountain };

export function agruparPorTipo(items) {
  const fijos = new Map(CATEGORIAS.map((c) => [c.id, { ...c, items: [] }]));
  const otros = new Map();
  for (const it of items) {
    const s = slug(it.tipo);
    const cat = CATEGORIAS.find((c) => c.claves.some((k) => s.includes(k)));
    if (cat) fijos.get(cat.id).items.push(it);
    else {
      const g = otros.get(s) ?? { id: s, nombre: it.tipo, ejemplos: '', Icon: ICONOS_EXTRA[s] ?? Compass, items: [] };
      g.items.push(it); otros.set(s, g);
    }
  }
  return [...fijos.values(), ...otros.values()];
}

function Contacto({ it }) {
  const n = (it.whatsapp || WA).replace(/\D/g, '');
  const msg = encodeURIComponent(`Hola ${it.oferente}, me interesa "${it.titulo}" en Manaure.`);
  const base = 'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300';
  return (
    <div className="flex flex-wrap gap-2 pt-1">
      <a href={`https://wa.me/${n}?text=${msg}`} target="_blank" rel="noopener noreferrer" className={`${base} bg-emerald-400 text-slate-950 hover:bg-emerald-300`}><MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />WhatsApp</a>
      {[[it.instagram, Instagram, 'Instagram'], [it.facebook, Facebook, 'Facebook'], [it.web, Globe, 'Sitio web']].map(([u, I, l]) => u && (
        <a key={l} href={enlace(u)} target="_blank" rel="noopener noreferrer" className={`${base} border border-slate-600 text-slate-200 hover:border-emerald-400`}><I className="h-3.5 w-3.5" aria-hidden="true" />{l}</a>
      ))}
    </div>
  );
}

function Precio({ it }) {
  return it.precio ? (
    <p className="shrink-0 text-right leading-tight">
      <strong className="block text-lg text-emerald-300">{cop.format(it.precio)}</strong>
      {it.unidad && <span className="text-[11px] text-slate-400">por {it.unidad}</span>}
    </p>
  ) : <p className="shrink-0 text-right text-sm font-semibold text-emerald-300">{it.precioTexto || 'Consultar'}</p>;
}

function Oferta({ it }) {
  const [abierta, setAbierta] = useState(false);
  const uid = useId();
  const visibles = it.incluye.slice(0, 3);
  const resto = it.incluye.length - visibles.length;
  const hayMas = resto > 0 || it.noIncluye?.length > 0 || it.requisitos || it.descripcion;
  return (
    <article className="flex gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3 sm:gap-4 sm:p-4">
      {it.foto && (
        <img src={foto(it.foto, 300)} alt="" width="300" height="300" loading="lazy" decoding="async"
          onError={(e) => { const t = e.currentTarget; const alt = fotoAlt(it.foto, 300); if (alt && !t.dataset.r) { t.dataset.r = '1'; t.src = alt; } else t.style.display = 'none'; }}
          className="h-20 w-20 shrink-0 rounded-lg bg-slate-800 object-cover sm:h-24 sm:w-24" />
      )}
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h4 className="font-display text-base font-bold leading-snug">{it.titulo}</h4>
            <p className="truncate text-xs text-emerald-200/80">{it.oferente}</p>
          </div>
          <Precio it={it} />
        </div>
        {(it.duracion || it.capacidad) && (
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
            {it.duracion && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden="true" />{it.duracion}</span>}
            {it.capacidad && <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" aria-hidden="true" />{it.capacidad}</span>}
          </p>
        )}
        {visibles.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {visibles.map((x) => <li key={x} className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[11px] text-emerald-200">{x}</li>)}
            {resto > 0 && !abierta && <li className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-slate-400">+{resto}</li>}
          </ul>
        )}
        {hayMas && (
          <button aria-expanded={abierta} aria-controls={uid} onClick={() => setAbierta((v) => !v)} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 focus-visible:outline-2 focus-visible:outline-emerald-300">
            {abierta ? 'Menos' : 'Más detalles'} <ChevronDown className={`h-3.5 w-3.5 transition-transform ${abierta ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        )}
        <AnimatePresence initial={false}>
          {abierta && (
            <motion.div id={uid} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden text-xs text-slate-300">
              {it.descripcion && <p className="leading-relaxed text-slate-400">{it.descripcion}</p>}
              {it.incluye.length > 3 && <p className="mt-2"><strong className="text-slate-200">Incluye también:</strong> {it.incluye.slice(3).join(', ')}</p>}
              {it.noIncluye?.length > 0 && <p className="mt-2"><strong className="text-slate-200">No incluye:</strong> {it.noIncluye.join(', ')}</p>}
              {it.requisitos && <p className="mt-2"><strong className="text-slate-200">Requisitos:</strong> {it.requisitos}</p>}
            </motion.div>
          )}
        </AnimatePresence>
        <Contacto it={it} />
      </div>
    </article>
  );
}

function Panel({ g, abierto, alternar }) {
  const uid = useId();
  const vacio = g.items.length === 0;
  const { Icon } = g;
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40">
      <h3>
        <button id={`${uid}-h`} aria-expanded={abierto && !vacio} aria-controls={`${uid}-p`} disabled={vacio} onClick={alternar}
          className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-900 disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-300">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300"><Icon className="h-6 w-6" aria-hidden="true" /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-xl font-extrabold leading-tight">{g.nombre}</span>
            {g.ejemplos && <span className="block truncate text-sm text-slate-400">{g.ejemplos}</span>}
          </span>
          <span className="shrink-0 rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-300">{vacio ? 'Próximamente' : `${g.items.length} ${g.items.length === 1 ? 'oferta' : 'ofertas'}`}</span>
          {!vacio && <ChevronDown className={`h-5 w-5 shrink-0 text-emerald-300 transition-transform ${abierto ? 'rotate-180' : ''}`} aria-hidden="true" />}
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {abierto && !vacio && (
          <motion.div id={`${uid}-p`} role="region" aria-labelledby={`${uid}-h`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: 'easeInOut' }} className="overflow-hidden">
            <div className="grid gap-3 border-t border-slate-800 p-4 lg:grid-cols-2">
              {g.items.map((it, i) => <Oferta key={`${it.id}-${i}`} it={it} />)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Cascada({ data, cargando }) {
  const grupos = useMemo(() => agruparPorTipo(data), [data]);
  const [abiertos, setAbiertos] = useState(() => new Set());
  const primero = grupos.find((g) => g.items.length)?.id;
  const esAbierto = (id) => (abiertos.has(id) || (abiertos.size === 0 && !abiertos.has('__ninguno') && id === primero));
  const alternar = (id) => setAbiertos((prev) => {
    const base = prev.size === 0 && !prev.has('__ninguno') ? new Set([primero]) : new Set(prev);
    base.delete('__ninguno');
    base.has(id) ? base.delete(id) : base.add(id);
    if (base.size === 0) base.add('__ninguno');
    return base;
  });
  return (
    <section className="bg-slate-950 px-4 py-20 text-slate-100 md:px-12" aria-busy={cargando}>
      <div className="mx-auto max-w-6xl">
        <motion.header {...aparece()} className="mb-10 max-w-2xl">
          <p className="mb-2 text-emerald-300">Oferta turística</p>
          <h2 className="font-script text-5xl md:text-6xl">Elige cómo quieres vivir Manaure</h2>
        </motion.header>
        <div className="space-y-3">
          {grupos.map((g) => <Panel key={g.id} g={g} abierto={esAbierto(g.id)} alternar={() => alternar(g.id)} />)}
        </div>
      </div>
    </section>
  );
}
