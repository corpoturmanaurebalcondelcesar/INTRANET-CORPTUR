import { useCallback, useEffect, useRef, useState } from 'react';

const VERR = {
  'not-allowed': 'Permiso de micrófono denegado. Actívalo en el navegador; dentro de un iframe puede bloquearse: abre la página en una pestaña nueva o usa el dictado del teclado.',
  'service-not-allowed': 'El servicio de voz no está permitido en este contexto (iframe o ajustes del navegador). Escribe tu pregunta o usa el dictado del teclado.',
  'no-speech': 'No escuché nada. Toca el micrófono e inténtalo de nuevo.',
  network: 'Sin conexión con el servicio de voz. Revisa tu internet o escribe tu pregunta.',
  'audio-capture': 'No se detectó ningún micrófono.',
  'language-not-supported': 'El idioma de voz no está disponible en este navegador.',
};
const clean = (t) => String(t).replace(/\s+/g, ' ').replace(/[.。…]+\s*$/, '').trim();
const getSR = () => (typeof window === 'undefined' ? null : window.SpeechRecognition || window.webkitSpeechRecognition || null);

/**
 * Reconocimiento de voz es-CO (Web Speech API). onInterim(texto) mientras habla; onFinal(texto) al terminar.
 * Se detiene al ocultar la pestaña / salir de la página y libera el micrófono al desmontar.
 */
export default function useVoice({ onInterim, onFinal, lang = 'es-CO' }) {
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState('');
  const rec = useRef(null);
  const cb = useRef({ onInterim, onFinal });
  cb.current = { onInterim, onFinal };
  const supported = !!getSR();

  const stop = useCallback(() => {
    const r = rec.current; rec.current = null;
    if (r) { r.onresult = r.onerror = r.onend = r.onstart = null; try { r.abort(); } catch { /* ya detenido */ } }
    setListening(false);
  }, []);

  const start = useCallback(() => {
    const SR = getSR();
    if (!SR) { setMessage('Tu navegador no admite reconocimiento de voz. Escribe aquí o usa el dictado del teclado.'); return; }
    stop();
    let r;
    try { r = new SR(); } catch { setMessage('No se pudo iniciar el reconocimiento de voz. Escribe tu pregunta.'); return; }
    r.lang = lang; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1; rec.current = r;
    let fin = '', last = '', done = false;
    r.onstart = () => { setListening(true); setMessage('Escuchando… habla ahora'); };
    r.onresult = (ev) => {
      let interim = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) { const t = ev.results[i][0].transcript; if (ev.results[i].isFinal) fin += ` ${t}`; else interim += ` ${t}`; }
      last = clean(fin + interim); cb.current.onInterim?.(last);
      if (fin && !done) { done = true; cb.current.onFinal?.(clean(fin)); }
    };
    r.onerror = (ev) => { done = true; if (ev.error !== 'aborted') setMessage(VERR[ev.error] || `No se pudo usar la voz (${ev.error}). Escribe tu pregunta.`); setListening(false); };
    r.onend = () => { if (rec.current === r) { rec.current = null; if (!done && last) { done = true; cb.current.onFinal?.(last); } } setListening(false); setMessage((m) => (m.startsWith('Escuchando') ? '' : m)); };
    try { r.start(); } catch { stop(); setMessage('No se pudo acceder al micrófono. Escribe tu pregunta.'); }
  }, [lang, stop]);

  useEffect(() => {
    const hide = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', stop);
    return () => { document.removeEventListener('visibilitychange', hide); window.removeEventListener('pagehide', stop); stop(); };
  }, [stop]);

  return { supported, listening, message, clearMessage: () => setMessage(''), toggle: () => (listening ? stop() : start()), stop };
}
