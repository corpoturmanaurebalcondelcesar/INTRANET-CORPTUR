import CatalogSection from '../ui/CatalogSection';
import { accommodations } from '../../data/accommodations';
export default function OfertaAlojamientos({ onOpen }) {
  return <CatalogSection id="alojamientos" title="Alojamientos" intro="Dónde dormir en Manaure." items={accommodations} onOpen={onOpen} />;
}
