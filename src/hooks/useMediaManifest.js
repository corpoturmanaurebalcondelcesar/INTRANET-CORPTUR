import { useMemo } from 'react';
import { attractions, birds } from '../data/attractions';
import { accommodations } from '../data/accommodations';
import { sportsServices } from '../data/sportsServices';
import { magicalPlaces } from '../data/magicalPlaces';

// Catálogo unificado y categorías disponibles.
export default function useMediaManifest() {
  return useMemo(() => {
    const all = [...attractions, ...birds, ...accommodations, ...sportsServices, ...magicalPlaces];
    return { all, categories: [...new Set(all.map((x) => x.category))] };
  }, []);
}
