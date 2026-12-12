import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 8501,
    strictPort: false,
    open: false,
    host: true
  }
});
