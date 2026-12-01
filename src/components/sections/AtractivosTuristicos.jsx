import CatalogSection from '../ui/CatalogSection';
import { attractions, birds } from '../../data/attractions';
export default function AtractivosTuristicos({ onOpen }) {
  return <CatalogSection id="atractivos" title="Atractivos turísticos" filterable onOpen={onOpen}
    intro="Plazas, aguas cristalinas, miradores y el catálogo de aves de la Serranía del Perijá." items={[...attractions, ...birds]} />;
}
