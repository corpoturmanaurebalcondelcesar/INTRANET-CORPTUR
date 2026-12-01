import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    base: env.VITE_BASE || '/', // antes estaba fijo; ahora sale del .env
    plugins: [react(), tailwindcss()],
    server: { host: true, port: 5173, watch: { usePolling: true } },
  };
});
