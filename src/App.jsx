import { MotionConfig } from 'framer-motion';
import Home from './pages/Home';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-svh bg-slate-950 font-sans selection:bg-emerald-400 selection:text-slate-950">
        <Home />
      </div>
    </MotionConfig>
  );
}
