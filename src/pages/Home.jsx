import { lazy, Suspense, useCallback, useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeroManaure from '../components/sections/HeroManaure';
import AtractivosTuristicos from '../components/sections/AtractivosTuristicos';
import Aves from '../components/sections/Aves';
import OfertaAlojamientos from '../components/sections/OfertaAlojamientos';
import ServiciosDeportivos from '../components/sections/ServiciosDeportivos';
import LugaresRealismoMagico from '../components/sections/LugaresRealismoMagico';
import MediaGalleryModal from '../components/media/MediaGalleryModal';

const AsistenteDTI = lazy(() => import('../components/sections/AsistenteDTI')); // three + gsap se cargan aparte del resto

export default function Home() {
  const [sel, setSel] = useState(null);
  const close = useCallback(() => setSel(null), []);
  return (
    <>
      <a href="#dti" className="bg-accent fixed left-3 top-3 z-[60] -translate-y-20 rounded-full px-4 py-2 text-sm font-semibold focus:translate-y-0">Saltar al contenido</a>
      <Navbar />
      <main>
        <HeroManaure />
        <Suspense fallback={<section id="dti" className="grid min-h-[60svh] place-items-center t-muted">Cargando el asistente del destino…</section>}>
          <AsistenteDTI onOpen={setSel} />
        </Suspense>
        <AtractivosTuristicos onOpen={setSel} />
        <Aves onOpen={setSel} />
        <OfertaAlojamientos onOpen={setSel} />
        <ServiciosDeportivos onOpen={setSel} />
        <LugaresRealismoMagico onOpen={setSel} />
      </main>
      <Footer />
      <MediaGalleryModal item={sel} onClose={close} />
    </>
  );
}
