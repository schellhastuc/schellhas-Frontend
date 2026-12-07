import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // En desarrollo, /api va al backend local: así la cookie de sesión es del mismo origen.
    proxy: { '/api': 'http://localhost:4000' },
  },
});
