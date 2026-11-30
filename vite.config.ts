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
          if (id.includes('vite/preload-helper') || id.includes('commonjsHelpers')) {
            return 'react-vendor';
          }
          if (!id.includes('node_modules')) return;
          if (
            id.includes('/react/') ||
            id.includes('/react-dom/') ||
            id.includes('/scheduler/') ||
            id.includes('/zustand/') ||
            id.includes('/use-sync-external-store/')
          ) {
            return 'react-vendor';
          }
          if (id.includes('/three/')) return 'three-core';
          if (id.includes('@react-three/') || id.includes('/three-stdlib/')) return 'r3f-drei';
          if (id.includes('lucide-react')) return 'icons-ui';
          if (
            id.includes('framer-motion') ||
            id.includes('motion-dom') ||
            id.includes('motion-utils')
          ) {
            return 'motion-ui';
          }
        },
      },
    },
  },
});
