const n = (p, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${p}${a + i}`);
export const magicalPlaces = [
  { id: 'periplo', title: 'Periplo', category: 'Realismo mágico', narrativeTag: 'Donde el cielo toca la sierra',
    shortDescription: 'Caminatas entre frailejones y niebla hacia cumbres que parecen sacadas de una novela de Macondo.',
    folder: 'Periplo', media: n('Periplo', 1, 11) },
  { id: 'noche-estrellada', title: 'Noche estrellada', category: 'Realismo mágico', narrativeTag: 'Acampar bajo la Vía Láctea',
    shortDescription: 'Carpas iluminadas bajo un cielo sin contaminación lumínica en la Serranía del Perijá.',
    folder: 'Periplo', media: n('NocheEstrellada', 1, 3) },
];
