import { defineConfig } from 'vite';

export default defineConfig({
  optimizeDeps: {
    exclude: ['leaflet/dist/leaflet.css']
  }
});

