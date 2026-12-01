import { useEffect, useState } from 'react';
import { SEED } from '../data/oferta';
import { driveId } from './fotos';
import { mapear, parseCSV, parsePrecio, slug } from './parse';

export { slug };

// Hoja "SI OfertaTuristica": pestañas Oferentes (operadores) y ProductosOfrecidos (oferta), ambas con IMPORTRANGE.
// La hoja debe estar compartida como lector ("Cualquier persona con el enlace"), o usa las URL "Publicar en la web".
const E = import.meta.env;
const ID = E.VITE_SHEET_ID;
const fuente = (nombre, gid, url) =>
  url || `https://docs.google.com/spreadsheets/d/${ID}/gviz/tq?tqx=out:csv&headers=1&${gid ? `gid=${gid}` : `sheet=${encodeURIComponent(nombre)}`}`;
const URL_OPERADORES = fuente(E.VITE_TAB_OPERADORES ?? 'Oferentes', E.VITE_GID_OPERADORES, E.VITE_URL_OPERADORES);
const URL_OFERTA = fuente(E.VITE_TAB_OFERTA ?? 'ProductosOfrecidos', E.VITE_GID_OFERTA, E.VITE_URL_OFERTA);

const CAMPOS = {
  operadores: {
    id: ['id-operador', 'id', 'codigo-operador', 'codigo'],
    nombre: ['nombre-operador', 'nombre', 'operador', 'empresa', 'oferente', 'nombre-del-establecimiento-o-iniciativa-turistica'],
    whatsapp: ['whatsapp', 'celular', 'telefono-contacto', 'telefono-de-contacto', 'telefono', 'movil', 'contacto'],
    instagram: ['instagram', 'ig'], facebook: ['facebook', 'fb'],
    web: ['web', 'sitio-web', 'pagina-web', 'sitio'],
    redes: ['redes', 'redes-sociales', 'link-redes'],
  },
  oferta: {
    id: ['id-producto', 'id'],
    operador: ['id-operador', 'nombre-operador', 'operador'],
    operadorNombre: ['nombre-operador'],
    tipo: ['categoria-servicio', 'tipo-de-turismo', 'tipo', 'categoria'],
    titulo: ['nombre-producto-servicio', 'nombre-producto', 'titulo', 'nombre'],
    descripcion: ['descripcion-producto', 'descripcion'],
    duracion: ['duracion-estimada', 'duracion'],
    capMin: ['capacidad-minima'], capMax: ['capacidad-maxima'],
    precio: ['tarifa-cop', 'tarifa', 'precio'],
    incluye: ['incluye'], noIncluye: ['no-incluye'], requisitos: ['requisitos-turista', 'requisitos'],
    estado: ['estado-oferta', 'estado', 'activo'],
    foto: ['link', 'link-imagen', 'imagen', 'foto', 'fotos'], // celda con enlace(s) de Drive
  },
};
const OCULTOS = ['inactivo', 'inactiva', 'suspendido', 'suspendida', 'retirado', 'cancelado', 'oculto', 'no', 'false', 'falso', '0'];
const lista = (t) => t.split(/[|;\n]/).map((s) => s.trim()).filter(Boolean);
const enlaces = (t) => t.split(/[\s,;|]+/).filter(Boolean);
const red = (txt, dom) => txt.match(new RegExp(`https?://[^\\s,;|]*${dom}[^\\s,;|]*`, 'i'))?.[0] ?? '';

export function construir(filasOperadores, filasOferta) {
  const ops = mapear(filasOperadores, CAMPOS.operadores);
  const porClave = new Map();
  ops.forEach((o) => { if (o.id) porClave.set(slug(o.id), o); if (o.nombre) porClave.set(slug(o.nombre), o); });

  return mapear(filasOferta, CAMPOS.oferta)
    .filter((o) => o.titulo && !OCULTOS.includes(slug(o.estado)))
    .map((o, i) => {
      const op = porClave.get(slug(o.operador)) ?? {};
      const fotos = enlaces(o.foto).filter((u) => driveId(u) || /^https?:/.test(u) || /\.(jpe?g|png|webp|avif)$/i.test(u));
      const precio = parsePrecio(o.precio);
      return {
        id: o.id || String(i + 1),
        tipo: o.tipo || 'Otros',
        oferente: op.nombre || o.operadorNombre || o.operador || 'Oferente local',
        titulo: o.titulo,
        descripcion: o.descripcion,
        duracion: o.duracion,
        capacidad: o.capMin && o.capMax ? `${o.capMin} a ${o.capMax} personas` : o.capMax ? `Hasta ${o.capMax} personas` : o.capMin ? `Desde ${o.capMin} personas` : '',
        incluye: lista(o.incluye),
        noIncluye: lista(o.noIncluye),
        requisitos: o.requisitos,
        precio,
        precioTexto: precio ? '' : o.precio,
        unidad: '',
        foto: fotos[0] ?? '',
        fotos,
        whatsapp: op.whatsapp ?? '',
        instagram: op.instagram || red(op.redes ?? '', 'instagram\\.com'),
        facebook: op.facebook || red(op.redes ?? '', 'facebook\\.com'),
        web: op.web ?? '',
      };
    });
}

export function agrupar(items) {
  const tipos = new Map();
  for (const it of items) {
    const t = tipos.get(it.tipo) ?? new Map();
    t.set(it.oferente, [...(t.get(it.oferente) ?? []), it]);
    tipos.set(it.tipo, t);
  }
  return [...tipos].map(([tipo, of]) => ({ tipo, oferentes: [...of].map(([nombre, items]) => ({ nombre, items })) }));
}

const KEY = 'manaure:oferta:v2';
const REFRESH = 120_000;
const leer = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };

async function traer(url, signal) {
  const r = await fetch(url, { signal, cache: 'no-store' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const t = await r.text();
  if (/^\s*<(!doctype|html)/i.test(t)) throw new Error('La hoja no es pública (Google devolvió una página HTML)');
  return parseCSV(t);
}

export function useOferta() {
  const [estado, setEstado] = useState(() => {
    const c = leer();
    return { data: c?.data?.length ? c.data : SEED, cargando: !c, error: null, origen: c ? 'cache' : 'respaldo' };
  });
  useEffect(() => {
    let ac;
    const cargar = async () => {
      ac?.abort(); ac = new AbortController();
      const [ops, of] = await Promise.allSettled([traer(URL_OPERADORES, ac.signal), traer(URL_OFERTA, ac.signal)]);
      if (ac.signal.aborted) return;
      if (of.status === 'rejected') {
        console.warn('Hoja de oferta no disponible, se usa caché/respaldo:', of.reason);
        return setEstado((s) => ({ ...s, cargando: false, error: String(of.reason?.message ?? of.reason) }));
      }
      const data = construir(ops.status === 'fulfilled' ? ops.value : [], of.value);
      if (!data.length) return setEstado((s) => ({ ...s, cargando: false, error: 'La hoja no devolvió productos activos' }));
      try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), data })); } catch { /* cuota */ }
      setEstado({ data, cargando: false, error: ops.status === 'rejected' ? 'Operadores no disponibles' : null, origen: 'hoja' });
    };
    cargar();
    const iv = setInterval(cargar, REFRESH);
    const vis = () => document.visibilityState === 'visible' && cargar();
    document.addEventListener('visibilitychange', vis);
    return () => { ac?.abort(); clearInterval(iv); document.removeEventListener('visibilitychange', vis); };
  }, []);
  return estado;
}
