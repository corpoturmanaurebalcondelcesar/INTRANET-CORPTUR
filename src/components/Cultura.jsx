import { motion } from 'framer-motion';
import { Coffee, Mountain, Music, UtensilsCrossed } from 'lucide-react';

// TEXTO BASE: reemplaza con la historia y datos oficiales de Manaure (o llévalo a una pestaña "Cultura" de la hoja).
const PILARES = [
  { Icon: Music, t: 'Música vallenata', d: 'Tierra de compositores y acordeones, donde las tardes se cantan.' },
  { Icon: Coffee, t: 'Café de montaña', d: 'Aroma de altura en las laderas de la Serranía del Perijá.' },
  { Icon: Mountain, t: 'Balcón natural', d: 'Miradores y ríos de agua fresca sobre el valle del Cesar.' },
  { Icon: UtensilsCrossed, t: 'Mesa manaurera', d: 'Cocina de la región, hecha con ingredientes de la finca.' },
];
const aparece = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-80px' }, transition: { duration: 0.7, ease: 'easeOut' } };

export default function Cultura() {
  return (
    <section className="relative overflow-hidden bg-emerald-950 px-6 py-24 text-emerald-50 md:px-12">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-2">
        <motion.div {...aparece}>
          <p className="mb-3 text-emerald-300">Cultura manaurera</p>
          <h2 className="font-script text-5xl leading-tight md:text-7xl">Donde la montaña se hace canción</h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-emerald-100/90">Manaure es el Balcón del Cesar: un pueblo de clima fresco, ríos cristalinos y gente que lleva el folclor vallenato en la voz. Aquí el turismo se vive despacio, entre una taza de café, un sendero y una tertulia al caer la tarde.</p>
        </motion.div>
        <ul className="grid gap-5 sm:grid-cols-2">
          {PILARES.map(({ Icon, t, d }, i) => (
            <motion.li key={t} {...aparece} transition={{ ...aparece.transition, delay: i * 0.1 }} className="rounded-2xl border border-emerald-800/70 bg-emerald-900/40 p-6">
              <Icon className="mb-4 h-6 w-6 text-emerald-300" aria-hidden="true" />
              <h3 className="font-display text-xl font-bold">{t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-emerald-100/80">{d}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
