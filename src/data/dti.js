// Ecosistema del Destino Turístico Inteligente (DTI) de Manaure: actores, herramientas y flujos de información.
// Adaptado de SI_Turismo_Primland3.html. Posición relativa (fx, fy) sobre el plano 3D.
const RAW = [
  // id, fx, fy, icono, etiqueta, color, tipo, actor, palabras clave (filas de herramientas), descripción técnica, guía para el visitante
  ['pers', .07, .14, '🧑‍💼', 'Personal\nOperativo', '#5fb4e8', 'actor', 'CORPTUR', [], 'Opera Control de Datos para validar y corregir la Base de datos Unificada.', 'El equipo de CORPTUR que mantiene la información del destino al día.'],
  ['oper', .07, .5, '🧭', 'Operadores\nTurísticos', '#5fb4e8', 'actor', 'OPERADORES', [], 'Diligencian los formularios de Caracterización y Legalidad.', 'Guías, hospedajes y aventura locales: ellos te atienden. Pídeles confirmar precios y disponibilidad.'],
  ['plan', .07, .88, '📋', 'Planeación', '#5fb4e8', 'actor', 'PLANEACIÓN', [], 'Publica insumos de planeación en la INTRANET.', 'Planeación municipal: define hacia dónde crece el turismo en Manaure.'],
  ['tur', .93, .62, '🧳', 'Turistas', '#5fb4e8', 'actor', 'TURISTAS', [], 'Interactúan con la Página Web (consulta y formulario) y reciben asistencia del asistente.', 'Eres tú: explora, pregunta al asistente, contacta al oferente y cuéntanos cómo te fue.'],
  ['ctrl', .27, .18, '🛡️', 'Control de\nDatos', '#5fb4e8', 'tool', 'CORPTUR', ['control de datos'], 'Validación y calidad de datos; flujo bidireccional con la Base de datos Unificada.', 'Garantiza que lo que ves (precios, contactos, legalidad) esté revisado.'],
  ['fcar', .27, .42, '📝', 'Formulario\nCaracterización', '#c58a55', 'tool', 'OPERADORES', ['formulario de caracterizacion'], 'Captura el perfil y los servicios de cada operador hacia la Unificada.', 'Así se registra cada oferente y sus servicios.'],
  ['fleg', .27, .62, '⚖️', 'Formulario\nLegalidad', '#c58a55', 'tool', 'OPERADORES', ['formulario de legalidad'], 'Captura RNT, vigencias y documentos legales hacia la Unificada.', 'Verifica RNT y vigencias: busca la insignia de legalidad en cada oferente.'],
  ['intra', .27, .88, '🏛️', 'INTRANET', '#5fb4e8', 'tool', 'PLANEACIÓN', ['intranet'], 'Sitio interno de Planeación (Sites + Drive) que alimenta la Unificada.', 'Sitio interno de Planeación de la Alcaldía.'],
  ['uni', .5, .42, '🗄️', 'Base de datos\nUnificada', '#2fbf8a', 'tool', 'CORPTUR', ['unificada'], 'Fuente maestra (Sheets): recibe formularios, INTRANET y turistas; envía al Tablero y segmenta hacia Operadores.', 'El corazón del destino: toda la oferta que ves sale de aquí, en tiempo real.'],
  ['tab', .5, .1, '📈', 'Tablero de\nCaracterización', '#f2b04a', 'tool', 'CORPTUR', ['tablero'], 'Looker Studio: indicadores de caracterización y legalidad.', 'Indicadores del destino: cuántos oferentes hay y qué tan formalizados están.'],
  ['bdt', .55, .86, '📊', 'Base de Datos\nTuristas', '#2fbf8a', 'tool', 'CORPTUR', ['base de datos turistas', 'satisfaccion'], 'Respuestas de turistas registradas desde la Página Web; se integran a la Unificada.', 'Tu opinión (formulario de satisfacción) mejora el destino.'],
  ['bdo', .74, .16, '🗂️', 'Base de Datos\nOperadores', '#2fbf8a', 'tool', 'CORPTUR', ['base de datos operadores'], 'Segmento de la Unificada que consumen JavaScript y el asistente.', 'El directorio de oferentes que consulta el asistente.'],
  ['js', .74, .38, '⚙️', 'JavaScript', '#f2b04a', 'tool', 'TURISTAS', ['oferta', 'javascript'], 'Consume Base de Datos Operadores y el asistente para alimentar la Página Web (gviz → CSV → JSON).', 'Trae la oferta en vivo desde Google Sheets a esta página.'],
  ['web', .72, .62, '🌐', 'Página Web', '#3aa7c9', 'tool', 'TURISTAS', ['corptur.com', 'pagina web'], 'Sitio público: interacción bidireccional con Turistas y registro hacia Base de Datos Turistas.', 'Aquí estás: explora atractivos, aves, alojamientos y aventura, y escribe por WhatsApp.'],
  ['ia', .93, .16, '🤖', 'Asistente\nIA', '#e8825f', 'tool', 'TURISTAS', ['chatbot', 'modelo ia'], 'Asistente conversacional conectado a la Base de Datos Operadores; responde por texto o voz.', 'Pregúntale por actividades, dónde dormir o qué hacer. Puedes hablarle con el micrófono.'],
];
export const NODES = RAW.map((a) => ({ id: a[0], fx: a[1], fy: a[2], ic: a[3], lb: a[4], c: a[5], k: a[6], u: [a[7]], m: a[8], d: a[9], guide: a[10] }));
export const NB = Object.fromEntries(NODES.map((n) => [n.id, n]));

// Flujos: 'as' = adscripción de actor (sin flecha), 'bi' = bidireccional.
const FLOWS = [['pers', 'ctrl', 'as'], ['oper', 'fcar', 'as'], ['oper', 'fleg', 'as'], ['plan', 'intra', 'as'], ['ctrl', 'uni', 'bi'], ['fcar', 'uni'], ['fleg', 'uni'], ['intra', 'uni'], ['bdt', 'uni'], ['uni', 'tab'], ['uni', 'bdo'], ['bdo', 'ia'], ['bdo', 'js'], ['ia', 'js'], ['js', 'web'], ['web', 'bdt'], ['web', 'tur', 'bi']];
export const EDGES = FLOWS.flatMap(([a, b, t], i) => (t === 'bi' ? [{ a, b, curve: 0.7, o: i * 0.13 }, { a: b, b: a, curve: 0.7, o: i * 0.13 + 0.5 }] : [{ a, b, curve: 0, o: i * 0.13, as: t === 'as' }]));

export const ROLES = [['ALL', 'Todos'], ['CORPTUR', 'CORPTUR'], ['OPERADORES', 'Operadores'], ['PLANEACIÓN', 'Planeación'], ['TURISTAS', 'Turistas'], ['OK', 'Activas'], ['DEV', 'En desarrollo']];
export const ROLE_ACTOR = { CORPTUR: 'pers', OPERADORES: 'oper', 'PLANEACIÓN': 'plan', TURISTAS: 'tur' };
export const TYPE_LABEL = { db: 'Base de datos', plat: 'Plataforma', form: 'Formulario', web: 'Página Web', dash: 'Tablero de control', dev: 'Desarrollo', actor: 'Actor' };
export const NODE_TYPE = { pers: 'actor', oper: 'actor', plan: 'actor', tur: 'actor', ctrl: 'plat', fcar: 'form', fleg: 'form', intra: 'plat', uni: 'db', tab: 'dash', bdt: 'db', bdo: 'db', js: 'dev', web: 'web', ia: 'plat' };

// Herramientas registradas (respaldo local de la hoja Ilustracion_SI). Sin link = en desarrollo.
export const TOOLS = [
  { name: 'Base de datos Unificada', impl: 'Estructura', user: 'CORPTUR', type: 'Base de datos', link: 'https://docs.google.com/spreadsheets/d/1RLfuDwQYBxW5JFl0UgHd1CZcd_oTx1_3nHMk7URLId0/edit?gid=0#gid=' },
  { name: 'Control de Datos', impl: 'Arquitectura', user: 'CORPTUR', type: 'Plataforma', link: 'https://www.appsheet.com/start/7518ae43-c3bc-4fc2-a55f-976b0eb805ee' },
  { name: 'Formulario de Caracterización', impl: 'Estructura', user: 'OPERADORES', type: 'Formulario', link: 'https://forms.gle/oSLaKVsdnCZ7xpH69' },
  { name: 'Formulario de Legalidad', impl: 'Estructura', user: 'OPERADORES', type: 'Formulario', link: 'https://forms.gle/SnKiUS7ob4rZdqLS7' },
  { name: 'Formulario de Satisfacción', impl: 'Estructura', user: 'TURISTAS', type: 'Formulario', link: 'https://forms.gle/dQUMojoHM1TEfL8e8' },
  { name: 'INTRANET', impl: 'Ingeniería', user: 'PLANEACIÓN', type: 'Página Web', link: 'https://sites.google.com/view/manaurebalcndecesar/inicio' },
  { name: 'Base de datos Operadores', impl: 'Estructura', user: 'CORPTUR', type: 'Base de datos', link: 'https://docs.google.com/spreadsheets/d/1JwhIIdMvPJdJQhKNM4PeBbRZy-E6y4UVIoXRlwaUdeE/edit?gid=2126561797#gid=2126561797' },
  { name: 'Base de datos Turistas', impl: 'Estructura', user: 'CORPTUR', type: 'Base de datos', link: 'https://docs.google.com/spreadsheets/d/1JwhIIdMvPJdJQhKNM4PeBbRZy-E6y4UVIoXRlwaUdeE/edit?gid=2126561797#gid=2126561797' },
  { name: 'Corptur.com', impl: 'Ingeniería', user: 'TURISTAS', type: 'Página Web', link: 'https://www.corptur.com' },
  { name: 'Oferta turística Regional', impl: 'Ingeniería', user: 'TURISTAS', type: 'Base de datos', link: 'https://corpoturmanaurebalcondelcesar.github.io/OfertaTuristica/' },
  { name: 'Tablero de Caracterización', impl: 'Arquitectura', user: 'CORPTUR', type: 'Tablero de Control', link: '' },
  { name: 'Modelo IA ChatBot', impl: 'Inteligencia Artificial', user: 'TURISTAS', type: 'Plataforma', link: '' },
  { name: 'JavaScript (consumo GViz/CSV)', impl: 'Ingeniería', user: 'TURISTAS', type: 'Desarrollo', link: '' },
];
export const DEFAULT_URL = 'https://www.corptur.com';

export const MANUAL = [
  { n: '01', t: 'Explora el ecosistema', d: 'Gira el mapa 3D y toca un nodo para ver cómo viaja la información del destino.' },
  { n: '02', t: 'Pregunta al asistente', d: 'Escribe o habla: «¿dónde puedo ver aves?», «parapente», «glamping». Responde con fotos, tarifas y contacto.' },
  { n: '03', t: 'Contacta y disfruta', d: 'Escribe por WhatsApp al oferente, confirma tarifas y reserva tu experiencia en Manaure.' },
];
