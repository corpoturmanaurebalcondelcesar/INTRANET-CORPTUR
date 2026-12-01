import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Compass, ExternalLink, Home, Layers, Minus, Plus, Telescope, X, MessageCircle, Filter } from 'lucide-react';
import AsistenteChat, { useAssistant } from '../ui/AsistenteChat';
import SmartImg from '../ui/SmartImg';
import { priceLabel, waLink } from '../ui/Contacto';
import { useCatalog } from '../../lib/sheets';
import { buildIndex, search, CATEGORIES } from '../../lib/pseudoIA';
import { norm } from '../../lib/parse';
import { createDtiScene } from '../../lib/dtiScene';
import { DEFAULT_URL, EDGES, MANUAL, NODES, NODE_TYPE, ROLES, ROLE_ACTOR, TOOLS, TYPE_LABEL } from '../../data/dti';
import { PRIORITY, useAmbientClaim } from '../../hooks/useAmbientPalette';

const FB = { ctrl: 'https://www.appsheet.com/start/7518ae43-c3bc-4fc2-a55f-976b0eb805ee', fcar: 'https://forms.gle/oSLaKVsdnCZ7xpH69', fleg: 'https://forms.gle/SnKiUS7ob4rZdqLS7', intra: 'https://sites.google.com/view/manaurebalcndecesar/inicio', web: DEFAULT_URL };

function buildNodes() {
  return NODES.map((n) => {
    const t = TOOLS.find((x) => n.m.some((k) => norm(x.name).includes(k)));
    const url = n.k === 'tool' ? (t?.link || FB[n.id] || '') : '';
    return { ...n, x: 0, z: 0, url, tool: t };
  });
}
const isDev = (n) => n.k === 'tool' && !n.url;
const passRole = (role) => (n) => {
  if (role === 'ALL') return true;
  if (role === 'OK') return n.k === 'actor' || !isDev(n);
  if (role === 'DEV') return isDev(n);
  return n.u.includes(role) || n.id === ROLE_ACTOR[role];
};

export default function AsistenteDTI({ onOpen }) {
  const reduced = useReducedMotion();
  const cat = useCatalog();
  const index = useMemo(() => buildIndex(cat.items), [cat.items]);
  const assistant = useAssistant(index);
  const nodes = useMemo(buildNodes, []);
  const canvas = useRef(null), api = useRef(null), compass = useRef(null);
  const [ready, setReady] = useState(false), [failed, setFailed] = useState(false), [started, setStarted] = useState(false);
  const [role, setRole] = useState('ALL'), [sel, setSel] = useState(null), [tip, setTip] = useState(null);
  const [panel, setPanel] = useState(null); // {type:'node',id} | {type:'cat',key,label,emoji}
  const [chatOpen, setChatOpen] = useState(false);
  const selNode = sel && nodes.find((n) => n.id === sel);
  const catHits = useMemo(() => (panel?.type === 'cat' ? search(index, panel.key, 8) : []), [panel, index]);
  useAmbientClaim('dti:panel', catHits[0]?.item.cover, PRIORITY.hover, panel?.type === 'cat' && !!catHits[0]);

  useEffect(() => {
    let s;
    try {
      const font = getComputedStyle(document.body).fontFamily;
      s = createDtiScene(canvas.current, {
        nodes, edges: EDGES.map((e) => ({ ...e })), reduced: !!reduced, font,
        onHover: (id, x, y) => setTip(id ? { id, x, y } : null),
        onPick: (id) => { setSel(id); setPanel({ type: 'node', id }); },
        onCamera: (th) => { if (compass.current) compass.current.style.transform = `rotate(${-th}rad)`; },
      });
      api.current = s; setReady(true);
    } catch (e) { console.warn('[dti] WebGL no disponible', e); setFailed(true); }
    return () => { s?.dispose(); api.current = null; };
  }, [nodes]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { api.current?.setReduced(!!reduced); }, [reduced]);
  useEffect(() => { api.current?.setFilter(passRole(role)); }, [role, ready]);
  useEffect(() => { api.current?.setSelected(sel); }, [sel, ready]);

  const start = () => { setStarted(true); api.current?.intro(); };
  const pickNode = useCallback((id) => { setSel(id); setPanel({ type: 'node', id }); api.current?.focusNode(id); }, []);
  const closePanel = () => { setPanel(null); setSel(null); api.current?.home(); };
  const pickCat = (c) => {
    setSel(null); setPanel({ type: 'cat', emoji: c[0], label: c[1], key: c[2] });
    api.current?.frameNodes(['web', 'ia', 'js']); setStarted(true);
  };
  const askFromPanel = (q) => { assistant.ask(q); setChatOpen(true); };
  const tipNode = tip && nodes.find((n) => n.id === tip.id);

  return (
    <section id="dti" aria-labelledby="dti-h" className="relative px-4 py-16 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 max-w-3xl">
          <p className="hud-label t-accent">Manual de uso y disfrute del DTI</p>
          <h2 id="dti-h" className="font-display text-3xl font-extrabold leading-tight t-main sm:text-5xl">Manaure, Balcón del Cesar: tu destino inteligente</h2>
          <p className="mt-3 text-base leading-relaxed t-muted">Explora cómo fluye la información del destino y deja que el asistente te recomiende dónde ir, qué hacer y con quién hablar.</p>
        </header>

        <ol className="mb-6 grid gap-3 sm:grid-cols-3">
          {MANUAL.map((m) => (
            <li key={m.n} className="glass rounded-2xl p-4"><span className="hud-label t-accent">{m.n}</span><p className="font-display font-bold t-main">{m.t}</p><p className="mt-1 text-sm leading-snug t-muted">{m.d}</p></li>
          ))}
        </ol>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="glass-strong relative isolate h-[72svh] min-h-[480px] overflow-hidden rounded-3xl">
            <canvas ref={canvas} tabIndex={0} role="img" aria-label="Mapa 3D del ecosistema del destino turístico inteligente. Arrastra para girar, flechas para mover, más y menos para acercar, cero para volver." className="absolute inset-0 h-full w-full touch-pan-y outline-none focus-visible:ring-2" style={{ '--tw-ring-color': 'rgb(var(--amb-accent-rgb))' }} />
            {failed && <div className="absolute inset-0 grid place-items-center p-8 text-center t-muted">Tu dispositivo no puede mostrar el mapa 3D. El asistente y el catálogo siguen disponibles.</div>}

            {/* Controles superiores */}
            <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
              <label className="glass-chip pointer-events-auto flex items-center gap-2 rounded-full py-1.5 pl-3 pr-2 text-xs t-main">
                <Filter size={14} aria-hidden="true" /><span className="sr-only sm:not-sr-only">Rol</span>
                <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filtrar por rol" className="rounded-full bg-transparent py-1 pr-1 text-xs t-main outline-none">{ROLES.map(([v, l]) => <option key={v} value={v} className="text-black">{l}</option>)}</select>
              </label>
              <div className="pointer-events-auto flex items-center gap-1.5">
                <div className="glass-chip grid h-10 w-10 place-items-center rounded-full" title="Brújula" aria-hidden="true"><div id="cmp" ref={compass} className="relative grid place-items-center"><Compass size={22} className="t-accent" /><span className="absolute -top-2.5 text-[9px] font-bold t-main">N</span></div></div>
                {[[Plus, 'Acercar', () => api.current?.zoom(0.8)], [Minus, 'Alejar', () => api.current?.zoom(1.25)], [Layers, 'Vista cenital', () => api.current?.aerial()], [Home, 'Vista inicial', () => api.current?.home()]].map(([I, l, f]) => (
                  <button key={l} type="button" onClick={f} aria-label={l} title={l} className="glass-chip ring-focus grid h-10 w-10 place-items-center rounded-full t-main transition hover:brightness-125"><I size={17} aria-hidden="true" /></button>
                ))}
              </div>
            </div>

            {tipNode && <div className="glass pointer-events-none absolute z-10 max-w-[220px] -translate-x-1/2 -translate-y-full rounded-xl px-3 py-2 text-xs" style={{ left: tip.x, top: tip.y - 14 }}><p className="font-bold t-main">{tipNode.lb.replace('\n', ' ')}</p><p className="t-muted">{tipNode.k === 'actor' ? 'Actor' : TYPE_LABEL[NODE_TYPE[tipNode.id]]}{isDev(tipNode) ? ' · en desarrollo' : ''}</p></div>}

            {/* Landing */}
            <AnimatePresence>
              {!started && ready && (
                <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="absolute inset-0 z-20 grid place-items-center p-6 text-center" style={{ background: 'linear-gradient(to top, rgb(var(--amb-bg-rgb) / .78), rgb(var(--amb-bg-rgb) / .25))' }}>
                  <div className="max-w-md space-y-4">
                    <p className="font-display text-2xl font-extrabold t-main sm:text-3xl">Así viaja la información de tu visita</p>
                    <p className="text-sm t-muted">Del operador local a tu pantalla, en tiempo real desde la hoja de CORPTUR.</p>
                    <button type="button" onClick={start} className="bg-accent ring-focus inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold transition hover:brightness-110"><Telescope size={18} aria-hidden="true" />Explorar el ecosistema</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Barra flotante de categorías */}
            <nav aria-label="Categorías de experiencias" className="no-scrollbar absolute inset-x-0 bottom-3 z-10 flex justify-start gap-2 overflow-x-auto px-3 sm:justify-center">
              {CATEGORIES.map((c) => (
                <button key={c[2]} type="button" onClick={() => pickCat(c)} aria-pressed={panel?.key === c[2]} className={`ring-focus shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition ${panel?.key === c[2] ? 'bg-accent' : 'glass-chip t-main hover:brightness-125'}`}><span aria-hidden="true">{c[0]} </span>{c[1]}</button>
              ))}
            </nav>

            {/* Panel lateral deslizante */}
            <aside aria-label="Detalle" className={`dti-panel glass-strong absolute inset-y-0 right-0 z-30 flex w-full max-w-sm flex-col ${panel ? 'translate-x-0' : 'translate-x-full'}`} aria-hidden={!panel} inert={!panel ? '' : undefined}>
              <div className="flex items-center justify-between gap-2 p-4 pb-2">
                <p className="hud-label t-accent">{panel?.type === 'cat' ? 'Categoría' : selNode ? (selNode.k === 'actor' ? 'Actor' : TYPE_LABEL[NODE_TYPE[selNode.id]]) : ''}</p>
                <button type="button" onClick={closePanel} aria-label="Cerrar panel" className="glass-chip ring-focus grid h-9 w-9 place-items-center rounded-full t-main"><X size={16} aria-hidden="true" /></button>
              </div>
              <div className="no-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto p-4 pt-1">
                {panel?.type === 'node' && selNode && (
                  <>
                    <h3 className="font-display text-2xl font-extrabold leading-tight t-main"><span aria-hidden="true">{selNode.ic} </span>{selNode.lb.replace('\n', ' ')}</h3>
                    <ul className="flex flex-wrap gap-1.5">
                      {selNode.u.map((u) => <li key={u} className="rounded-full px-2.5 py-1 text-[11px] t-main" style={{ background: 'rgb(var(--amb-accent-rgb) / .16)' }}>{u}</li>)}
                      {selNode.tool?.impl && <li className="rounded-full px-2.5 py-1 text-[11px] t-main" style={{ background: 'rgb(255 255 255 / .1)' }}>{selNode.tool.impl}</li>}
                      {isDev(selNode) && <li className="rounded-full px-2.5 py-1 text-[11px] t-main" style={{ background: 'rgb(255 255 255 / .1)' }}>En desarrollo</li>}
                    </ul>
                    <p className="text-sm leading-relaxed t-main">{selNode.guide}</p>
                    <p className="text-xs leading-relaxed t-muted">{selNode.d}</p>
                    <div className="flex flex-wrap gap-2">
                      {selNode.url && <a href={selNode.url} target="_blank" rel="noopener noreferrer" className="bg-accent ring-focus inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold">Abrir<ExternalLink size={14} aria-hidden="true" /></a>}
                      {selNode.id === 'ia' && <button type="button" onClick={() => setChatOpen(true)} className="glass-chip ring-focus rounded-full px-4 py-2 text-sm font-semibold t-main">Hablar con el asistente</button>}
                    </div>
                  </>
                )}
                {panel?.type === 'cat' && (
                  <>
                    <h3 className="font-display text-2xl font-extrabold t-main"><span aria-hidden="true">{panel.emoji} </span>{panel.label}</h3>
                    {!catHits.length && <p className="text-sm t-muted">Sin resultados por ahora. Pregúntale al asistente.</p>}
                    <ul className="space-y-2.5">
                      {catHits.map(({ item: it }) => (
                        <li key={it.id}>
                          <button type="button" onClick={() => onOpen?.(it)} className="glass-chip ring-focus flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition hover:brightness-125">
                            <SmartImg media={it.cover} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold t-main">{it.title}</span><span className="block truncate text-xs t-muted">{[it.municipio || it.location, priceLabel(it)].filter(Boolean).join(' · ')}</span></span>
                            {waLink(it) && <span className="sr-only">Contacto disponible</span>}
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button type="button" onClick={() => askFromPanel(panel.label)} className="bg-accent ring-focus rounded-full px-4 py-2 text-sm font-semibold">Preguntar al asistente</button>
                  </>
                )}
              </div>
            </aside>
          </div>

          {/* Chat */}
          <div className={`glass-strong rounded-3xl p-4 ${chatOpen ? '' : 'hidden lg:block'} h-[72svh] min-h-[480px]`}>
            <AsistenteChat assistant={assistant} onOpen={(it) => onOpen?.(it)} />
          </div>
        </div>
        {!chatOpen && <button type="button" onClick={() => setChatOpen(true)} className="bg-accent ring-focus mt-4 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold lg:hidden"><MessageCircle size={17} aria-hidden="true" />Abrir asistente</button>}
      </div>
    </section>
  );
}
