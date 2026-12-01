// Funciones puras (sin React ni entorno) para leer las hojas.
export const slug = (s = '') =>
  String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim().replace(/[_\s]+/g, '-').replace(/[^a-z0-9-]/g, '');

export function parseCSV(t) {
  const rows = []; let r = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { r.push(c); c = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; rows.push(r); r = []; }
    else c += ch;
  }
  if (c || r.length) { r.push(c); rows.push(r); }
  return rows;
}

// Celdas con errores de fórmula o IMPORTRANGE aún cargando se tratan como vacías.
export const limpiar = (v = '') => (/^(#(N\/A|REF!|VALUE!|ERROR!|NAME\?|DIV\/0!|NUM!)|cargando|loading)/i.test(v.trim()) ? '' : v.trim());

// "$ 65.000", "65,000", "$65.000,50", "Desde 80.000" -> número entero en COP (o null).
export function parsePrecio(v) {
  const m = String(v ?? '').match(/\d[\d.,]*/);
  if (!m) return null;
  let s = m[0].replace(/[.,]+$/, '');
  const d = s.lastIndexOf('.'), c = s.lastIndexOf(',');
  if (d > -1 && c > -1) { const dec = Math.max(d, c); s = s.slice(0, dec).replace(/[.,]/g, '') + '.' + s.slice(dec + 1); }
  else if (d > -1 || c > -1) {
    const p = s.split(d > -1 ? '.' : ',');
    s = p.length > 2 || p[1].length === 3 ? p.join('') : `${p[0]}.${p[1]}`;
  }
  const n = parseFloat(s);
  return Number.isFinite(n) ? Math.round(n) : null;
}

// Solo copia las columnas autorizadas (lista blanca); cualquier otra columna se ignora.
export function mapear(rows, campos) {
  const [head = [], ...filas] = rows;
  const cols = head.map((h) => slug(h).replace(/^\d+-/, ''));
  const idx = Object.entries(campos).map(([campo, alias]) => [campo, alias.map((a) => cols.indexOf(a)).find((i) => i >= 0) ?? -1]);
  return filas.map((r) => Object.fromEntries(idx.map(([campo, i]) => [campo, i >= 0 ? limpiar(r[i] ?? '') : ''])));
}
