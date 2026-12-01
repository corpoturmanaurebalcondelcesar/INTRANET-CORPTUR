import { MotionConfig } from 'framer-motion';
import Carrusel from './components/Carrusel';
import Cultura from './components/Cultura';
import Cascada from './components/Cascada';
import { useOferta } from './lib/sheets';

export default function App() {
  const { data, cargando } = useOferta();
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-svh bg-slate-950 font-sans selection:bg-emerald-400 selection:text-slate-950">
        <Carrusel />
        <Cultura />
        <Cascada data={data} cargando={cargando} />
        <footer className="border-t border-slate-900 bg-slate-950 py-8 text-center text-sm text-slate-500">
          © {new Date().getFullYear()} Corpotur Manaure, Balcón del Cesar. Precios sugeridos; confirma con cada oferente.
        </footer>
      </div>
    </MotionConfig>
  );
}
