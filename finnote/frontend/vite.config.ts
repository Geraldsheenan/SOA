import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Semua request /api diteruskan ke backend Express
    proxy: { '/api': 'http://localhost:3000' },
  },
});
