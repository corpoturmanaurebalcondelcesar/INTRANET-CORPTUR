import { motion } from 'framer-motion';
import SmartImg from '../ui/SmartImg';
export default function HeroManaure() {
  return (
    <section id="inicio" className="relative isolate grid min-h-[70svh] place-items-center overflow-hidden">
      <SmartImg folder="" name="Plaza4.jpg" lazy={false} alt="Plaza de Manaure al atardecer" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-50" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="px-4 text-center">
        <p className="font-script text-2xl text-emerald-300">Balcón del Cesar</p>
        <h1 className="font-display text-5xl font-extrabold text-white sm:text-7xl">Manaure</h1>
        <p className="mx-auto mt-3 max-w-xl text-slate-300">Naturaleza, aves, aventura y realismo mágico en la Serranía del Perijá.</p>
      </motion.div>
    </section>
  );
}
