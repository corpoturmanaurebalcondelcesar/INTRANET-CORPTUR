// Campos: id, title, category, shortDescription, narrativeTag, folder, media[], audioSrc?, videoSrc?
export const attractions = [
  { id: 'plaza-manaure', title: 'Plaza de Manaure', category: 'Patrimonio', narrativeTag: 'Corazón del pueblo',
    shortDescription: 'La plaza principal y su iglesia, punto de partida para conocer Manaure, Balcón del Cesar.',
    folder: 'QueHacerManaure', media: ['PlazaManaure', 'Plaza'] },
  { id: 'plaza-yo-manaure', title: 'Plaza y Los Pinos', category: 'Patrimonio', narrativeTag: 'Paseo de atardecer',
    shortDescription: 'Rincones urbanos y arbolados donde el pueblo se encuentra a conversar.',
    folder: '', media: ['Plaza4.jpg', 'Los pinos.jpg'] },
  { id: 'pozo-azul', title: 'Pozo Azul', category: 'Naturaleza', narrativeTag: 'Agua turquesa',
    shortDescription: 'Pozas de agua cristalina rodeadas de vegetación, ideales para un baño en la montaña.',
    folder: 'QueHacerManaure', media: ['PozoAzul'] },
  { id: 'la-danta', title: 'La Danta', category: 'Naturaleza', narrativeTag: 'Río y sombra',
    shortDescription: 'Balneario natural entre rocas y árboles, con zonas de descanso para la familia.',
    folder: 'QueHacerManaure', media: ['LaDanta'] },
  { id: 'que-hacer', title: 'Qué hacer en Manaure', category: 'Miradores', narrativeTag: 'Miradores y flores',
    shortDescription: 'Miradores sobre el valle, calles floridas y planes para todo un fin de semana.',
    folder: 'QueHacerManaure', media: ['Quehacer1', 'Quehacer2'] },
  { id: 'puntos-nfc', title: 'Puntos NFC', category: 'Experiencia digital', narrativeTag: 'Toca y descubre',
    shortDescription: 'Puntos interactivos NFC distribuidos por el destino para acceder a información al instante.',
    folder: 'PuntosNFC', media: [] },
];

const ave = (id, title, file, tag, desc, extra = {}) =>
  ({ id: `ave-${id}`, title, category: 'Aves del Perijá', narrativeTag: tag, shortDescription: desc, folder: 'Aves', media: [file], ...extra });

export const birds = [
  ave('canastero', 'Chamicero del Perijá (Canastero)', 'Chamicero del Perijá (Canastero)', 'Endémica', 'Ave discreta de la Serranía del Perijá.'),
  ave('chingolo', 'Chingolo común', 'Copetón', 'Canto de la mañana', 'Escucha su canto (Zonotrichia capensis).',
    { audioSrc: 'Aves/Chingolo-comun-Zonotrichia-capensis.mp3' }), // ajusta la extensión real del archivo
  ave('gorrion', 'Gorrión-montés del Perijá', 'Gorrión-montés del Perijá', 'Joya del bosque', 'Plumaje amarillo y negro entre el follaje.'),
  ave('metalura', 'Metalura del Perijá', 'Metalura del Perijá', 'Colibrí de altura', 'Colibrí brillante de los páramos.'),
  ave('perdiz', 'Perdiz de monte frentinegra', 'Perdiz de monte frentinegra', 'Sigilosa', 'Habita el sotobosque húmedo.'),
  ave('quetzal', 'Quetzal cabecidorado', 'Quetzal cabecidorado', 'Verde esmeralda', 'Una de las aves más buscadas por los observadores.'),
  ave('silfo', 'Silfo colilargo', 'Silfo colilargo', 'Cola de cometa', 'Colibrí de cola larga y vuelo veloz.'),
  ave('tangara-azul', 'Tangara de capucha azul', 'Tangara de capucha azul', 'Colores vivos', 'Plumaje azul y verde en bosques de montaña.'),
  ave('tangara-montana', 'Tangara de montaña ventriescarlata', 'Tangara de montaña ventriescarlata', 'Vientre de fuego', 'Habitante de los bosques nublados.'),
];
