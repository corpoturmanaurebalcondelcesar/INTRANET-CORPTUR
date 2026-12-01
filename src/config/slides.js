import { unsplash } from '../lib/fotos';
// `foto`: archivo en Fotos_PW. `respaldo`: imagen temporal si el archivo aún no existe.
export const SLIDES = [
  { titulo: 'Río Manaure', kicker: 'Turismo de río', foto: 'carrusel-01-rio-pozo-de-la-paz.jpg', respaldo: unsplash('photo-1544551763-46a013bb70d5') },
  { titulo: 'Ruta del Café', kicker: 'Turismo cafetero', foto: 'carrusel-02-cafe-fincas-perija.jpg', respaldo: unsplash('photo-1501339847302-ac426a4a7cbb') },
  { titulo: 'Cerro de la Cruz', kicker: 'Senderismo', foto: 'carrusel-03-senderismo-cerro-de-la-cruz.jpg', respaldo: unsplash('photo-1464822759023-fed622ff2c3b') },
  { titulo: 'Música vallenata', kicker: 'Cultura', foto: 'carrusel-04-cultura-vallenato.jpg', respaldo: unsplash('photo-1511671782779-c97d3d27a1d4') },
  { titulo: 'Aventura', kicker: 'Canopy y torrentismo', foto: 'carrusel-05-aventura-torrentismo.jpg', respaldo: unsplash('photo-1533587851505-d119e13fa0d7') },
  { titulo: 'Ecoturismo', kicker: 'Cabañas de montaña', foto: 'carrusel-06-ecoturismo-cabanas.jpg', respaldo: unsplash('photo-1587061949409-02df41d5e562') },
  { titulo: 'Balcón del Cesar', kicker: 'Mirador del valle', foto: 'carrusel-07-mirador-balcon-del-cesar.jpg', respaldo: unsplash('photo-1506744038136-46273834b3fb') },
];
