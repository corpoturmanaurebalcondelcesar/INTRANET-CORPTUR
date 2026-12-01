import { motion } from 'framer-motion';
import { Images, Music2 } from 'lucide-react';
import SmartImg from './SmartImg';

export default function ExperienceCard({ item, onOpen }) {
  const cover = item.media[0];
  return (
    <motion.article initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
      className="group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      <button type="button" onClick={() => onOpen(item)} aria-label={`Ver detalle de ${item.title}`}
        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-800">
          {cover
            ? <SmartImg folder={item.folder} name={cover} alt={`${item.title}, Manaure`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            : <div className="grid h-full place-items-center text-slate-600"><Images aria-hidden /></div>}
          <span className="absolute left-3 top-3 rounded-full bg-slate-950/70 px-3 py-1 text-xs text-emerald-300 backdrop-blur">{item.narrativeTag}</span>
          <span className="absolute bottom-3 right-3 flex gap-2 text-xs text-white">
            {item.media.length > 1 && <span className="flex items-center gap-1 rounded-full bg-slate-950/70 px-2 py-1"><Images size={14} aria-hidden />{item.media.length}</span>}
            {item.audioSrc && <span className="flex items-center gap-1 rounded-full bg-slate-950/70 px-2 py-1"><Music2 size={14} aria-hidden />Audio</span>}
          </span>
        </div>
        <div className="p-4">
          <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
          <p className="mt-1 line-clamp-3 text-sm text-slate-400">{item.shortDescription}</p>
        </div>
      </button>
    </motion.article>
  );
}
