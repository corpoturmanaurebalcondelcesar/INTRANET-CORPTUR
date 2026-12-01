import { useMemo } from 'react';
import Carrusel, { slideImage } from '../ui/Carrusel';
import { useCatalog } from '../../lib/sheets';

export default function HeroManaure() {
  const { hero } = useCatalog(); // filas con Seccion = HeroManaure en el Sheet (o diapositivas locales de src/data/hero.js)
  const slides = useMemo(() => hero.filter((s) => slideImage(s)), [hero]);
  return (
    <Carrusel slides={slides}>
      <p className="hud-label t-accent">Corpotur · Destino Turístico Inteligente</p>
      <h1 className="mt-2 font-display text-6xl font-extrabold leading-none tracking-tight t-main sm:text-8xl">Manaure</h1>
    </Carrusel>
  );
}
