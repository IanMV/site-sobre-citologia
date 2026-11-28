import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': new URL('./src', import.meta.url).pathname,
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('/three/')) return 'three-core';
          if (id.includes('@react-three/')) return 'r3f-drei';
          if (
            id.includes('framer-motion') ||
            id.includes('lucide-react') ||
            id.includes('zustand')
          ) {
            return 'motion-ui';
          }
        },
      },
    },
  },
});
