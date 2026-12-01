import CatalogSection from '../ui/CatalogSection';
import { sportsServices } from '../../data/sportsServices';
export default function ServiciosDeportivos({ onOpen }) {
  return <CatalogSection id="deportes" title="Servicios deportivos" intro="Adrenalina en la montaña." items={sportsServices} onOpen={onOpen} />;
}
