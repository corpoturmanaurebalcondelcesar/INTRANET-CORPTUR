export default function CategoryFilter({ categories, value, onChange }) {
  const opts = ['Todas', ...categories];
  return (
    <div role="group" aria-label="Filtrar por categoría" className="flex flex-wrap gap-2">
      {opts.map((c) => {
        const active = (value ?? 'Todas') === c;
        return (
          <button key={c} type="button" aria-pressed={active} onClick={() => onChange(c === 'Todas' ? null : c)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${active ? 'bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
            {c}
          </button>
        );
      })}
    </div>
  );
}
