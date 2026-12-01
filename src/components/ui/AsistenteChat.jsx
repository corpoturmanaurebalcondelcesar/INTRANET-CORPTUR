import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Send, Sparkles } from 'lucide-react';
import SmartImg from './SmartImg';
import { priceLabel, waLink } from './Contacto';
import useVoice from '../../hooks/useVoice';
import { botReply, SUGGESTIONS } from '../../lib/pseudoIA';
import { PRIORITY, useAmbientClaim } from '../../hooks/useAmbientPalette';

const WELCOME = { role: 'bot', text: 'Hola, soy el asistente del destino. Pregúntame por aves, parapente, glamping, fincas de café, planes con agua o dónde dormir. También puedes hablarme con el micrófono.', hits: [] };

/** Estado de la conversación con la pseudo IA (búsqueda local sobre el catálogo vivo). */
export function useAssistant(index) {
  const [messages, setMessages] = useState([WELCOME]);
  const ref = useRef(index);
  ref.current = index;
  const ask = useCallback((q, label) => {
    const text = String(q ?? '').trim(); if (!text) return;
    const r = botReply(ref.current, text);
    setMessages((m) => [...m.slice(-30), { role: 'user', text: label ?? text }, { role: 'bot', text: r.text, hits: r.hits }]);
  }, []);
  return { messages, ask };
}

function HitCard({ hit, onOpen }) {
  const it = hit.item, price = priceLabel(it), wa = waLink(it);
  const chips = [it.category, it.municipio || it.location, it.legal, it.rnt && `RNT ${it.rnt}`].filter(Boolean).slice(0, 4);
  return (
    <li className="glass-chip flex gap-3 rounded-2xl p-3">
      <SmartImg media={it.cover} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <p className="font-display text-sm font-bold leading-snug t-main">{it.title}</p>
          {price && <p className="shrink-0 text-xs font-semibold t-accent">{price}</p>}
        </div>
        <ul className="flex flex-wrap gap-1">{chips.map((c) => <li key={c} className="rounded-full px-2 py-0.5 text-[10.5px] t-main" style={{ background: 'rgb(var(--amb-accent-rgb) / 0.14)' }}>{c}</li>)}</ul>
        {it.shortDescription && <p className="line-clamp-2 text-xs leading-snug t-muted">{it.shortDescription}</p>}
        <div className="flex flex-wrap gap-2 pt-0.5">
          <button type="button" onClick={() => onOpen(it)} className="ring-focus rounded-full px-3 py-1 text-xs font-semibold t-main" style={{ background: 'rgb(255 255 255 / 0.12)' }}>Ver detalle</button>
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="bg-accent ring-focus rounded-full px-3 py-1 text-xs font-semibold">WhatsApp</a>}
        </div>
      </div>
    </li>
  );
}

export default function AsistenteChat({ assistant, onOpen }) {
  const { messages, ask } = assistant;
  const [text, setText] = useState('');
  const end = useRef(null);
  const voice = useVoice({ onInterim: setText, onFinal: (t) => { ask(t); setText(''); } });
  const last = useMemo(() => [...messages].reverse().find((m) => m.role === 'bot' && m.hits?.length), [messages]);
  useAmbientClaim('dti:chat', last?.hits[0]?.item.cover, PRIORITY.hover, !!last); // el fondo adopta la foto del mejor resultado
  useEffect(() => { end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, [messages]);
  const send = (e) => { e?.preventDefault(); voice.stop(); ask(text); setText(''); };
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="mb-3 flex items-center gap-2"><Sparkles size={18} className="t-accent" aria-hidden="true" /><h3 className="font-display text-lg font-extrabold t-main">Asistente turístico</h3></div>
      <div role="log" aria-live="polite" aria-label="Conversación con el asistente" className="no-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className={m.role === 'user' ? 'flex justify-end' : ''}>
            {m.role === 'user' ? <p className="bg-accent max-w-[85%] rounded-2xl rounded-br-md px-3.5 py-2 text-sm">{m.text}</p> : (
              <div className="space-y-2">
                <p className="max-w-[92%] rounded-2xl rounded-bl-md px-3.5 py-2 text-sm leading-relaxed t-main" style={{ background: 'rgb(255 255 255 / 0.09)' }}>{m.text}</p>
                {m.hits?.length > 0 && <ul className="space-y-2">{m.hits.map((h) => <HitCard key={h.item.id} hit={h} onOpen={onOpen} />)}</ul>}
              </div>
            )}
          </motion.div>
        ))}
        <div ref={end} />
      </div>
      {messages.length < 3 && <ul className="mt-3 flex flex-wrap gap-1.5">{SUGGESTIONS.map((s) => <li key={s}><button type="button" onClick={() => ask(s)} className="glass-chip ring-focus rounded-full px-3 py-1.5 text-xs t-main transition hover:brightness-125">{s}</button></li>)}</ul>}
      {voice.message && <p role="status" className="mt-2 text-xs leading-snug t-muted">{voice.message}</p>}
      <form onSubmit={send} className="mt-3 flex items-center gap-2">
        <label htmlFor="dti-q" className="sr-only">Pregunta al asistente</label>
        <input id="dti-q" value={text} onChange={(e) => setText(e.target.value)} placeholder={voice.listening ? 'Escuchando…' : 'Pregunta por un lugar, actividad u oferente'} autoComplete="off" className="min-w-0 flex-1 rounded-full border px-4 py-2.5 text-sm t-main placeholder:text-[rgb(var(--amb-muted-rgb))]" style={{ background: 'rgb(var(--amb-bg-rgb) / 0.7)', borderColor: 'rgb(var(--amb-accent-rgb) / 0.35)' }} />
        <button type="button" onClick={voice.toggle} aria-pressed={voice.listening} aria-label={voice.listening ? 'Detener escucha' : 'Preguntar por voz'} title={voice.supported ? (voice.listening ? 'Detener escucha' : 'Preguntar por voz (es-CO)') : 'Tu navegador no admite voz'}
          className={`ring-focus grid h-11 w-11 shrink-0 place-items-center rounded-full transition ${voice.listening ? 'bg-accent listening' : 'glass-chip t-main'}`}>
          {voice.supported ? <Mic size={18} aria-hidden="true" /> : <MicOff size={18} aria-hidden="true" />}
        </button>
        <button type="submit" aria-label="Enviar" className="bg-accent ring-focus grid h-11 w-11 shrink-0 place-items-center rounded-full transition hover:brightness-110"><Send size={17} aria-hidden="true" /></button>
      </form>
    </div>
  );
}
