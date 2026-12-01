import CatalogSection from '../ui/CatalogSection';
import { magicalPlaces } from '../../data/magicalPlaces';
export default function LugaresRealismoMagico({ onOpen }) {
  return <CatalogSection id="magia" title="Lugares llenos de magia" intro="Donde la niebla, las estrellas y la sierra parecen escritas por García Márquez." items={magicalPlaces} onOpen={onOpen} />;
}
