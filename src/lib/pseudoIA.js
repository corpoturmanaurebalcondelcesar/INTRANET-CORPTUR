// Pseudo IA conversacional (100 % local, sin API): búsqueda semántica ponderada por tokens normalizados sobre el catálogo
// unificado (Google Sheet: Oferentes + ProductosOfrecidos, y datos locales: atractivos, aves, alojamientos, deportes, lugares).
import { norm } from './parse';

export const STOP = new Set([
  'donde', 'quiero', 'puedo', 'tienen', 'existe', 'existen', 'algun', 'alguna', 'algunos', 'algunas', 'sobre', 'cuales', 'cual', 'como', 'para', 'estan', 'esta',
  'busco', 'buscar', 'favor', 'hola', 'buenas', 'buenos', 'dias', 'tardes', 'noches', 'hay', 'que', 'los', 'las', 'del', 'una', 'uno', 'con', 'por', 'mas', 'muy',
  'necesito', 'dime', 'dame', 'dar', 'podria', 'podrias', 'recomienda', 'recomiendas', 'recomendacion', 'sitio', 'sitios', 'lugar', 'lugares', 'tengo', 'tiene',
  'manaure', 'cesar', 'balcon', 'quisiera', 'gustaria', 'hacer', 'conocer', 'visitar', 'ver',
]);

// Sinónimos / familias: si la consulta contiene la clave (o su raíz), se añaden estos términos.
const EXPAND = {
  ecoturismo: ['ecoturismo', 'ecoturistico', 'ecolodge', 'naturaleza', 'sendero', 'senderismo', 'reserva', 'paramo', 'caminata'],
  naturaleza: ['naturaleza', 'sendero', 'rio', 'pozo', 'paramo', 'bosque'],
  aves: ['ave', 'aves', 'avistamiento', 'colibri', 'tangara', 'quetzal', 'pajaro', 'ornitologia', 'canto'],
  pajaro: ['ave', 'aves', 'avistamiento', 'colibri', 'tangara'],
  parapente: ['parapente', 'voladero', 'vuelo', 'aereo', 'sobola'],
  moto: ['moto', 'motos', 'cuatrimoto', 'ruta en moto', 'aventura'],
  glamping: ['glamping', 'cabana', 'alojamiento', 'domo'],
  agroturismo: ['agroturismo', 'finca', 'cafe', 'cacao', 'chocolate', 'cultivo', 'agro'],
  cafe: ['cafe', 'cafetero', 'finca', 'agroturismo', 'cata'],
  agua: ['agua', 'rio', 'pozo', 'balneario', 'cascada', 'danta', 'quebrada', 'bano'],
  rio: ['rio', 'agua', 'pozo', 'balneario', 'danta'],
  dormir: ['alojamiento', 'hospedaje', 'hotel', 'hostal', 'glamping', 'cabana', 'campestre'],
  hospedaje: ['alojamiento', 'hospedaje', 'hotel', 'hostal', 'glamping', 'cabana'],
  hotel: ['alojamiento', 'hotel', 'hostal', 'hospedaje'],
  comer: ['gastronomia', 'restaurante', 'comida', 'tipica'],
  aventura: ['aventura', 'parapente', 'senderismo', 'camping', 'trekking', 'paintball', 'cuatrimoto', 'deporte'],
  mirador: ['mirador', 'vista', 'panoramica', 'valle'],
  estrellas: ['estrellada', 'noche', 'camping', 'periplo', 'paramo'],
  noche: ['estrellada', 'noche', 'camping'],
  familia: ['familia', 'familiar', 'balneario', 'recreacion', 'centro turistico'],
};
const stem = (w) => (w.length > 5 && w.endsWith('es') ? w.slice(0, -2) : w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w);

export function tokenize(q) {
  let t = norm(q).split(/[^a-z0-9]+/).filter((x) => x.length >= 3 && !STOP.has(x));
  if (!t.length) t = [norm(q)].filter((x) => x.length >= 2);
  return [...new Set(t.map(stem))];
}
export function expandTokens(tokens) {
  const out = new Map(tokens.map((t) => [t, 1]));
  for (const t of tokens) {
    const ex = EXPAND[t] ?? EXPAND[Object.keys(EXPAND).find((k) => k.startsWith(t) && t.length >= 4) ?? ''];
    ex?.forEach((e) => e.split(' ').forEach((w) => { const s = stem(w); if (!out.has(s)) out.set(s, 0.6); })); // los sinónimos pesan menos que lo que escribió la persona
  }
  return out;
}

// Campos y pesos: nombre > categoría/tipo > municipio/ubicación/ruta/oferente > descripción > legalidad y detalles.
const FIELDS = [
  ['nombre', 5, (it) => it.title ?? ''],
  ['categoría', 3, (it) => `${it.category ?? ''} ${it.tipo ?? ''} ${it.narrativeTag ?? ''}`],
  ['municipio', 2, (it) => `${it.municipio ?? ''} ${it.location ?? ''}`],
  ['ruta', 2, (it) => it.ruta ?? ''],
  ['oferente', 2, (it) => (it.offers ?? []).map((o) => o.operator).join(' ')],
  ['descripción', 1.5, (it) => `${it.shortDescription ?? ''} ${it.longDescription ?? ''}`],
  ['legalidad', 1, (it) => `${it.legal ?? ''} ${it.rnt ? `rnt ${it.rnt}` : ''}`],
  ['detalles', 1, (it) => (it.offers ?? []).map((o) => `${o.title} ${o.description} ${o.duration} ${(o.includes ?? []).join(' ')} ${o.requirements}`).join(' ')],
];

/** Índice de búsqueda: textos normalizados por campo (se recalcula solo cuando cambia el catálogo). */
export function buildIndex(items) {
  return items.filter((it) => it.section !== 'HeroManaure').map((item) => ({ item, f: FIELDS.map(([label, w, get]) => [label, w, ` ${norm(get(item)).replace(/[^a-z0-9]+/g, ' ')} `]) }));
}

export function search(index, query, limit = 4) {
  const terms = expandTokens(tokenize(query));
  if (!terms.size) return [];
  const hits = [];
  for (const d of index) {
    let score = 0; const why = new Set();
    for (const [label, w, text] of d.f) for (const [t, tw] of terms) {
      if (text.includes(` ${t}`) || (t.length >= 4 && text.includes(t))) { score += w * tw * (text.includes(` ${t} `) ? 1 : 0.8); why.add(label); }
    }
    if (d.item.source === 'sheet') score += score ? 0.25 : 0; // empate: los datos vivos primero
    if (score > 0) hits.push({ item: d.item, score, why: [...why] });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}

const GREET = /^(hola|buen[oa]s?|hey|saludos|que tal)\b/;
export const SUGGESTIONS = ['¿Dónde puedo dormir?', 'Quiero ver aves', 'Parapente en Manaure', 'Un plan con agua', 'Café y fincas'];
export const CATEGORIES = [
  ['🌿', 'Ecoturismo', 'ecoturismo'], ['🦜', 'Aves', 'aves'], ['🪂', 'Parapente', 'parapente'], ['🏍️', 'Motos', 'moto'],
  ['⛺', 'Glamping', 'glamping'], ['🌾', 'Agroturismo', 'agroturismo'], ['☕', 'Café', 'cafe'], ['💧', 'Agua', 'agua'],
];

/** Respuesta del asistente: { text, hits[], empty }. */
export function botReply(index, q) {
  const raw = String(q ?? '').trim();
  if (!index.length) return { text: 'Aún no hay datos sincronizados. Intenta de nuevo en unos segundos.', hits: [], empty: true };
  if (!raw) return { text: 'Escribe o dicta lo que buscas: un lugar, una actividad o un oferente.', hits: [], empty: true };
  const hits = search(index, raw);
  const onlyGreeting = GREET.test(norm(raw)) && tokenize(raw).every((t) => t.length < 3 || STOP.has(t) || GREET.test(t));
  if (onlyGreeting && !hits.length) return { text: '¡Hola! Soy el asistente del destino. Pregúntame por aves, parapente, glamping, fincas de café, planes con agua o dónde dormir en Manaure.', hits: [], empty: true };
  if (!hits.length) return { text: 'No encontré coincidencias. Prueba con una actividad (parapente, aves, glamping), una categoría o el nombre de un oferente.', hits: [], empty: true };
  const lead = hits[0].item.title;
  return { text: hits.length === 1 ? `Encontré esto para ti: ${lead}.` : `Encontré ${hits.length} opciones. La más cercana a tu búsqueda: ${lead}.`, hits, empty: false };
}
