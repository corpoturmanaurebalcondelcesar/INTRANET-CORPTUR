import { useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeroManaure from '../components/sections/HeroManaure';
import AtractivosTuristicos from '../components/sections/AtractivosTuristicos';
import OfertaAlojamientos from '../components/sections/OfertaAlojamientos';
import ServiciosDeportivos from '../components/sections/ServiciosDeportivos';
import LugaresRealismoMagico from '../components/sections/LugaresRealismoMagico';
import MediaGalleryModal from '../components/media/MediaGalleryModal';

export default function Home() {
  const [sel, setSel] = useState(null);
  return (
    <>
      <Navbar />
      <main>
        <HeroManaure />
        <AtractivosTuristicos onOpen={setSel} />
        <h2 className="sr-only">Oferta turística</h2>
        <OfertaAlojamientos onOpen={setSel} />
        <ServiciosDeportivos onOpen={setSel} />
        <LugaresRealismoMagico onOpen={setSel} />
      </main>
      <Footer />
      <MediaGalleryModal item={sel} onClose={() => setSel(null)} />
    </>
  );
}
