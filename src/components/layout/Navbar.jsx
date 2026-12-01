import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CloudOff, Database, Radio } from 'lucide-react';
import { useCatalog } from '../../lib/sheets';

export const NAV = [
  ['dti', null, 'Asistente DTI'],
  ['atractivos', 'AtractivosTuristicos', 'Atractivos'],
  ['aves', 'Aves', 'Aves'],
  ['alojamientos', 'OfertaAlojamientos', 'Alojamientos'],
  ['deportes', 'ServiciosDeportivos', 'Deportes'],
  ['magia', 'LugaresRealismoMagico', 'Realismo mágico'],
];
const STATUS = {
  hoja: { Icon: Radio, text: 'En vivo', hint: 'Datos en vivo desde Google Sheets' },
  cache: { Icon: Database, text: 'Caché', hint: 'Datos en caché; actualizando desde Google Sheets' },
  respaldo: { Icon: CloudOff, text: 'Respaldo', hint: 'Sin conexión con la hoja: se muestran datos locales' },
};
export const navLinks = (bySection) => NAV.filter(([, sec]) => !sec || bySection[sec]?.length);

export default function Navbar() {
  const { bySection, origin, loading } = useCatalog();
  const [active, setActive] = useState('inicio');
  const [scrolled, setScrolled] = useState(false);
  const links = navLinks(bySection);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 24); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);
  useEffect(() => {
    const els = ['inicio', ...links.map(([id]) => id)].map((id) => document.getElementById(id)).filter(Boolean);
    if (!('IntersectionObserver' in window) || !els.length) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [links.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const st = STATUS[origin] ?? STATUS.respaldo;
  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6" style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}>
      <nav aria-label="Principal" className={`${scrolled ? 'glass-strong' : 'glass'} mx-auto flex max-w-7xl items-center gap-3 rounded-full py-2 pl-5 pr-2 transition-all duration-500`}>
        <a href="#inicio" className="ring-focus flex shrink-0 flex-col leading-none" aria-label="Manaure, inicio">
          <span className="font-display text-lg font-extrabold t-main">Manaure</span>
          <span className="hud-label hidden !text-[0.58rem] t-accent sm:block">Balcón del Cesar</span>
        </a>
        <ul className="no-scrollbar ml-auto flex min-w-0 items-center gap-1 overflow-x-auto text-sm">
          {links.map(([id, , label]) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={active === id ? 'true' : undefined} className="ring-focus relative block whitespace-nowrap rounded-full px-3.5 py-2 font-medium t-muted transition hover:brightness-150">
                {active === id && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full" style={{ background: 'rgb(var(--amb-accent-rgb) / 0.18)', boxShadow: 'inset 0 0 0 1px rgb(var(--amb-accent-rgb) / 0.4)' }} transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <span className={`relative ${active === id ? 't-main' : ''}`}>{label}</span>
              </a>
            </li>
          ))}
        </ul>
        <span title={st.hint} role="status" aria-label={st.hint} className="glass-chip hud-label hidden shrink-0 items-center gap-1.5 rounded-full px-3 py-2 !text-[0.62rem] t-muted md:inline-flex">
          <st.Icon size={12} className={loading && origin !== 'hoja' ? 'animate-pulse t-accent' : 't-accent'} aria-hidden="true" />{st.text}
        </span>
      </nav>
    </header>
  );
}
