import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  appType: 'mpa',
  plugins: [react()],
  server: { port: 5185, strictPort: true },
  optimizeDeps: { entries: ['index.html'] },
});
