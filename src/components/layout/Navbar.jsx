const links = [['atractivos', 'Atractivos'], ['alojamientos', 'Alojamientos'], ['deportes', 'Deportes'], ['magia', 'Realismo mágico']];
export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-900 bg-slate-950/85 backdrop-blur">
      <nav aria-label="Principal" className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <a href="#inicio" className="font-display text-lg font-extrabold text-white">Manaure</a>
        <ul className="flex gap-4 overflow-x-auto text-sm text-slate-300">
          {links.map(([id, t]) => <li key={id}><a className="whitespace-nowrap hover:text-emerald-300" href={`#${id}`}>{t}</a></li>)}
        </ul>
      </nav>
    </header>
  );
}
