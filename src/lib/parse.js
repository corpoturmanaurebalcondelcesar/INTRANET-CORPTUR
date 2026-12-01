// Funciones puras (sin React ni entorno) para leer y limpiar las hojas de Google Sheets.
export const norm = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
/** Encabezado → clave: "1.7 Tipo de servicio turístico" → "1_7_tipo_de_servicio_turistico". */
export const key = (h) => norm(h).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
export const slug = (s = '') => norm(s).replace(/[_\s]+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '');

/** CSV: comillas, comillas escapadas, saltos de línea dentro de celdas, CRLF y BOM. Descarta filas vacías. */
export function parseCSV(t) {
  t = String(t).replace(/^﻿/, '');
  const rows = []; let r = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { r.push(c); c = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; rows.push(r); r = []; }
    else c += ch;
  }
  if (c !== '' || r.length) { r.push(c); rows.push(r); }
  return rows.filter((x) => x.some((v) => v.trim() !== ''));
}

/** Filas → objetos con claves normalizadas (duplicadas: clave_2, clave_3…). */
export function toObjects(rows) {
  if (rows.length < 2) return [];
  const seen = {};
  const head = rows[0].map((h) => { const k = key(h) || 'col'; seen[k] = (seen[k] || 0) + 1; return seen[k] > 1 ? `${k}_${seen[k]}` : k; });
  return rows.slice(1).map((r) => Object.fromEntries(head.map((k, i) => [k, (r[i] ?? '').trim()])));
}

// Relleno que no es dato ("Por diligenciar", "No reportado", #N/A, #REF!, #ERROR!…) → vacío.
const JUNK = /^(por (diligenciar|evaluar|verificar)\b.*|no reportad[oa]\b.*|pendiente\b.*|sin (dato|datos|informacion)\b.*|n\/?a|null|undefined|cargando|loading|-+|#(error!?|n\/a|ref!|value!|name\?|div\/0!|null!?|num!)\S*)$/;
export const limpiar = (v) => { const s = String(v ?? '').replace(/\s+/g, ' ').trim(); return !s || JUNK.test(norm(s)) ? '' : s; };

/** Primer valor no vacío cuya clave de columna cumple alguna regex (por orden de prioridad). */
export const colv = (row, rxs) => {
  for (const rx of rxs) for (const k in row) if (rx.test(k)) { const v = limpiar(row[k]); if (v) return v; }
  return '';
};
/** Texto crudo (sin limpiar) de las columnas que cumplen la regex. */
export const colRaw = (row, rxs) => rxs.map((rx) => Object.keys(row).filter((k) => rx.test(k)).map((k) => row[k]).join(' ')).find((s) => s.trim()) ?? '';

export function safeUrl(u) {
  u = String(u ?? '').trim(); if (!u) return '';
  if (!/^https?:\/\//i.test(u)) u = `https://${u}`;
  try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; }
}
/** Enlace seguro: http(s), mailto: o tel:; '' si el valor no es ninguno. */
export function linkOf(v) {
  v = String(v ?? '').trim(); if (!v) return '';
  if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v)) return `mailto:${v}`;
  if (/^\+?[\d\s().-]{7,}$/.test(v) && v.replace(/\D/g, '').length >= 7) return `tel:${v.replace(/[^\d+]/g, '')}`;
  if (/\s/.test(v)) return '';
  if (/^https?:\/\//i.test(v) || /^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(\/\S*)?$/i.test(v)) return safeUrl(v);
  return '';
}
export const webOf = (v) => { const h = linkOf(v); return /^https?:/.test(h) ? h : ''; };
export const urlsIn = (t) => String(t ?? '').match(/https?:\/\/[^\s,;|"<>]+/gi) ?? [];
export const redIn = (t, dom) => urlsIn(t).find((u) => new RegExp(`(^|[./])${dom}`, 'i').test(u)) ?? '';

/** Número de WhatsApp (solo dígitos, con 57) desde enlace wa.me / api.whatsapp.com o un celular suelto. */
export function waNumber(...vals) {
  for (const raw of vals) {
    let s = String(raw ?? ''); if (!s.trim()) continue;
    try { s = decodeURIComponent(s); } catch { /* texto crudo */ }
    const m = s.match(/phone=\+?(\d{10,15})/) || s.match(/wa\.me\/\+?(\d{10,15})/) || s.match(/(?:\+?57)?[\s-]*(3\d{2})[\s.-]*(\d{3})[\s.-]*(\d{4})/);
    if (!m) continue;
    const d = m.length > 2 ? m[1] + m[2] + m[3] : m[1];
    return d.length === 10 ? `57${d}` : d;
  }
  return '';
}

/** "$ 65.000", "65,000", "$65.000,50", "Desde 80.000" → entero COP (o null). */
export function parsePrecio(v) {
  const m = String(v ?? '').match(/\d[\d.,]*/);
  if (!m) return null;
  let s = m[0].replace(/[.,]+$/, '');
  const d = s.lastIndexOf('.'), c = s.lastIndexOf(',');
  if (d > -1 && c > -1) { const dec = Math.max(d, c); s = `${s.slice(0, dec).replace(/[.,]/g, '')}.${s.slice(dec + 1)}`; }
  else if (d > -1 || c > -1) {
    const p = s.split(d > -1 ? '.' : ',');
    s = p.length > 2 || p[1].length === 3 ? p.join('') : `${p[0]}.${p[1]}`;
  }
  const n = parseFloat(s);
  return Number.isFinite(n) ? Math.round(n) : null;
}
export const lista = (t) => String(t ?? '').split(/[|;\n]/).map((s) => s.trim()).filter(Boolean);
export const unique = (a) => [...new Set(a)];

/** Consolida duplicados por clave: conserva el primero y rellena sus campos vacíos con los de los repetidos. */
export function mergeBy(list, keyFn, extend = () => {}) {
  const m = new Map(); let dup = 0;
  for (const x of list) {
    const k = keyFn(x); if (!k.replace('|', '')) continue;
    const p = m.get(k);
    if (!p) { m.set(k, { ...x }); continue; }
    dup++;
    for (const f in x) if ((p[f] === '' || p[f] == null || (Array.isArray(p[f]) && !p[f].length)) && x[f]) p[f] = x[f];
    extend(p, x);
  }
  return { list: [...m.values()], dup };
}
