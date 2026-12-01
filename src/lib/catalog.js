// Filas del Sheet (Oferentes + ProductosOfrecidos) + datos locales → catálogo único de items.
// Las columnas se detectan por CONTENIDO del encabezado (no por posición): el Sheet puede reordenarse o crecer.
import { colRaw, colv, linkOf, lista, mergeBy, parsePrecio, redIn, slug, unique, urlsIn, waNumber, webOf } from './parse';
import { driveId, nk } from './fotos';
import { attachMedia } from './media';
import { canonCategory, inferSection, normalizeSection } from '../data/sections';

/* Columnas "CMS" opcionales (Seccion, Titulo, Carpeta, Foto, Audio…): si existen, mandan sobre lo inferido. */
export const F = {
  ops: {
    id: [/^id_operador$/, /^id$/],
    name: [/^(titulo|title|nombre_web)$/, /nombre_del_establecimiento/, /^nombre(_comercial|_operador|_oferente)?$/, /razon_social/],
    tipo: [/tipo_de_servicio_turistico/, /^(tipo|categoria)$/],
    section: [/^(seccion|section|seccion_web)$/],
    cat: [/^(categoria_web|categoria_visible|category)$/],
    tag: [/^(etiqueta|tag|narrative_tag|narrativetag)$/],
    loc: [/^(ubicacion|ubicacion_web|lugar)$/, /ubicacion_exacta/, /direccion_fisica/],
    mun: [/(^|_)municipio/, /ubicacion_exacta/],
    desc: [/^(descripcion|description|descripcion_corta)$/, /(^|_)observaciones$/],
    about: [/vinculo_con_la_comunidad/],
    price: [/^(precio|tarifa|price|tarifas|precio_desde)$/],
    phone: [/telefono_de_contacto/, /^(telefono|celular|contacto)$/],
    wa: [/^whatsapp$/, /(^|_)whatsapp(_|$)/],
    ig: [/^(instagram|ig)$/], fb: [/^(facebook|fb)$/], yt: [/^youtube$/], tt: [/^tiktok$/], air: [/^airbnb$/],
    web: [/^(sitio_web|web|sitio|pagina_web)$/],
    mail: [/^(email_contacto|email|correo)$/],
    estado: [/^(estado_activo|estado|activo|visible)$/],
    legal: [/(^|_)(legalidad|estado_legal|vigencia)/, /estado_activo/],
    rnt: [/(^|_)rnt(_|$)/],
    cap: [/capacidad_max/],
    folder: [/^(carpeta|folder|carpeta_fotos)$/],
    photos: [/^(foto|fotos|imagen|imagenes|media|archivo|archivos|nombre_foto|nombre_fotos)$/],
    audio: [/^(audio|canto|audio_archivo)$/],
    video: [/^video$/],
  },
  prods: {
    id: [/^id_operador$/], oper: [/^nombre_operador$/, /^operador$/],
    name: [/nombre_producto_servicio/, /^nombre_producto$/, /^(titulo|nombre)$/],
    cat: [/categoria_servicio/, /^(tipo_de_turismo|tipo|categoria)$/],
    desc: [/descripcion_producto/, /^descripcion$/], dur: [/duracion_estimada/, /^duracion$/],
    capMin: [/capacidad_minima/], capMax: [/capacidad_maxima/],
    tarifa: [/tarifa_cop/, /^(tarifa|precio)$/],
    incluye: [/^incluye$/], noIncluye: [/^no_incluye$/], req: [/requisitos/],
    estado: [/estado_oferta/, /^(estado|activo)$/],
    link: [/(^|_)(link|links|imagen|foto|fotos|url|enlace)(_|$)/],
  },
};
const OCULTOS = new Set(['inactivo', 'inactiva', 'suspendido', 'suspendida', 'retirado', 'cancelado', 'oculto', 'no', 'false', 'falso', '0']);
const hidden = (estado) => OCULTOS.has(slug(estado));

/** Reparte enlaces sueltos (a veces Sitio_Web trae el Instagram) en su red. */
function distribute(urls) {
  const out = {};
  for (const u of urls) {
    const k = /instagram\.com/i.test(u) ? 'instagram' : /facebook\.com|fb\.com/i.test(u) ? 'facebook' : /tiktok\.com/i.test(u) ? 'tiktok'
      : /youtu\.?be/i.test(u) ? 'youtube' : /airbnb\.|airpaz\./i.test(u) ? 'airbnb' : /wa\.me|whatsapp\.com/i.test(u) ? 'wa' : 'web';
    out[k] ??= u;
  }
  return out;
}
const sameOp = (a, b) => nk(a.title) === nk(b.title) || (a.opId && a.opId === b.opId);

function operatorItem(r) {
  const P = (k) => colv(r, F.ops[k]);
  const title = P('name');
  if (!title || hidden(P('estado'))) return null;
  const tipo = P('tipo'), desc = P('desc'), about = P('about'), explicit = normalizeSection(P('section'));
  const segs = String(tipo).split('/').map((s) => s.trim()).filter(Boolean);
  const raw = [P('web'), P('ig'), P('fb'), P('yt'), P('tt'), P('air')].flatMap((v) => { const u = urlsIn(v); return u.length ? u : [webOf(v)].filter(Boolean); });
  const d = distribute(raw);
  const phone = P('phone'), price = parsePrecio(P('price')), loc = P('loc'), idRaw = P('id');
  const legal = /^(activo|inactivo)$/i.test(P('legal')) ? '' : P('legal');
  return {
    id: `sheet-${slug(idRaw || title)}`, opId: slug(idRaw), kind: 'oferente',
    section: explicit ?? inferSection(`${tipo} ${title}`), explicitSection: !!explicit,
    title, category: P('cat') || canonCategory(tipo) || 'Oferta local', tipo,
    narrativeTag: P('tag') || segs[1] || segs[0] || 'Manaure',
    shortDescription: desc || about, explicitDesc: !!colv(r, [F.ops.desc[0]]), longDescription: desc && about ? about : '',
    location: loc, municipio: P('mun') || loc, capacity: P('cap') ? `Hasta ${P('cap')} personas` : '',
    legal, rnt: P('rnt'), ruta: '',
    price, priceText: price ? '' : P('price'),
    contact: {
      whatsapp: waNumber(P('wa'), phone, d.wa) || '',
      phone: /\d{7}/.test(phone) ? phone : '',
      email: linkOf(P('mail')).replace(/^mailto:/, ''),
      instagram: redIn(P('ig'), 'instagram\\.com') || d.instagram || '',
      facebook: redIn(P('fb'), '(web\\.|m\\.)?facebook\\.com') || d.facebook || '',
      youtube: d.youtube || '', tiktok: d.tiktok || '', airbnb: d.airbnb || '', web: d.web || '',
    },
    folder: P('folder'), media: lista(P('photos')), audioSrc: P('audio'), videoSrc: P('video'),
    offers: [], source: 'sheet',
  };
}

function offerFrom(r) {
  const P = (k) => colv(r, F.prods[k]);
  const name = P('name');
  if (!name || hidden(P('estado'))) return null;
  const price = parsePrecio(P('tarifa')), min = P('capMin'), max = P('capMax');
  const links = urlsIn(colRaw(r, F.prods.link));
  const photos = links.filter((u) => driveId(u) || /\.(jpe?g|png|webp|avif|mp4)(\?|$)/i.test(u));
  return {
    id: slug(P('id')), operatorName: P('oper'), cat: P('cat'),
    offer: {
      id: slug(`${P('id')}-${name}`), title: name, description: P('desc'), duration: P('dur'),
      capacity: min && max ? `${min} a ${max} personas` : max ? `Hasta ${max} personas` : min ? `Desde ${min} personas` : '',
      price, priceText: price ? '' : P('tarifa'),
      includes: lista(P('incluye')), excludes: lista(P('noIncluye')), requirements: P('req'), operator: P('oper'),
    },
    photos, web: links.find((u) => !photos.includes(u)) ?? '',
  };
}

/** Oferentes + productos → items. Duplicados consolidados (mergeBy) y productos cruzados con su oferente. */
export function buildCatalog(opRows = [], prodRows = []) {
  const merged = mergeBy(opRows.map(operatorItem).filter(Boolean), (o) => nk(o.opId || o.title), (p, x) => {
    p.contact = { ...x.contact, ...Object.fromEntries(Object.entries(p.contact).filter(([, v]) => v)) };
    p.media = unique([...p.media, ...x.media]);
  });
  const ops = merged.list;
  const byKey = new Map();
  ops.forEach((o) => { if (o.opId) byKey.set(o.opId, o); byKey.set(slug(o.title), o); });
  const prods = mergeBy(prodRows.map(offerFrom).filter(Boolean), (p) => `${nk(p.offer.title)}|${nk(p.id || p.operatorName)}`).list;
  const extra = [];
  for (const p of prods) {
    const op = byKey.get(p.id) ?? byKey.get(slug(p.operatorName));
    if (op) {
      op.offers.push(p.offer); op.media = unique([...op.media, ...p.photos]);
      if (!op.contact.web && p.web) op.contact.web = p.web;
      if (!op.ruta && /ruta|sendero|recorrido|camin/i.test(p.offer.title)) op.ruta = p.offer.title;
    } else extra.push({
      id: `sheet-prod-${p.offer.id}`, kind: 'oferta', section: inferSection(`${p.cat} ${p.offer.title}`), title: p.offer.title, category: canonCategory(p.cat) || p.cat || 'Oferta local',
      narrativeTag: p.operatorName || p.cat || 'Manaure', shortDescription: p.offer.description, location: '', municipio: '', legal: '', rnt: '', ruta: '', capacity: p.offer.capacity,
      price: p.offer.price, priceText: p.offer.priceText, contact: { whatsapp: '' }, folder: '', media: p.photos, offers: [p.offer], source: 'sheet',
    });
  }
  for (const o of ops) {
    const prices = o.offers.map((x) => x.price).filter(Boolean);
    if (prices.length) { o.price = Math.min(...prices); o.priceFrom = prices.length > 1 && Math.min(...prices) !== Math.max(...prices); o.priceText = ''; }
  }
  const out = [...ops, ...extra];
  out.dup = merged.dup;
  return out;
}

export const normalizeLocal = (it) => ({ kind: 'local', location: '', municipio: '', legal: '', rnt: '', ruta: '', capacity: '', price: null, priceText: '', contact: {}, offers: [], audioSrc: '', videoSrc: '', ...it, source: 'local' });

const filled = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => (Array.isArray(v) ? v.length : v !== '' && v != null)));
/** El Sheet manda: si un item del Sheet coincide por título con uno local, lo completa/sobrescribe campo a campo. */
export function mergeCatalog(local, remote) {
  const out = new Map(local.map((it) => [nk(it.title), it]));
  for (const r of remote) {
    const k = nk(r.title), l = out.get(k);
    if (!l) { out.set(`${k}#${out.size}`, r); continue; }
    const { explicitSection, explicitDesc, ...rest } = r;
    if (!explicitDesc && l.shortDescription) delete rest.shortDescription;
    out.set(k, { ...l, ...filled(rest), contact: { ...l.contact, ...filled(r.contact) }, section: explicitSection ? r.section : l.section, source: 'sheet' });
  }
  return [...out.values()];
}
export const finalize = (items) => items.map(attachMedia);
