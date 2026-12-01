import { useState } from 'react';
import CategoryFilter from './CategoryFilter';
import ExperienceCard from './ExperienceCard';

export default function CatalogSection({ id, title, intro, items, onOpen, filterable = false }) {
  const [cat, setCat] = useState(null);
  const cats = [...new Set(items.map((x) => x.category))];
  const shown = cat ? items.filter((x) => x.category === cat) : items;
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="mx-auto max-w-6xl scroll-mt-16 px-4 py-14">
      <h2 id={`${id}-t`} className="font-display text-3xl font-extrabold text-white">{title}</h2>
      {intro && <p className="mt-2 max-w-2xl text-slate-400">{intro}</p>}
      {filterable && cats.length > 1 && <div className="mt-5"><CategoryFilter categories={cats} value={cat} onChange={setCat} /></div>}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((it) => <ExperienceCard key={it.id} item={it} onOpen={onOpen} />)}
      </div>
    </section>
  );
}
