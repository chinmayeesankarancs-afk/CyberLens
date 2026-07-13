import { defineConfig, build } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// Statically replaced at bundle time — eliminates every
// process.env.NODE_ENV reference that React/ReactDOM ship in dev builds.
const defines = {
  'process.env.NODE_ENV': JSON.stringify('production'),
  'process.env': '{}',
  'global': 'globalThis',
};

export default defineConfig({
  define: defines,

  plugins: [
    react(),
    {
      name: 'build-background',
      async closeBundle() {
        await build({
          configFile: false,
          define: defines,
          plugins: [],
          build: {
            outDir: 'dist',
            emptyOutDir: false,
            lib: {
              entry: resolve(__dirname, 'src/background.ts'),
              name: 'CyberLensBackground',
              formats: ['iife'],
              fileName: () => 'background.js',
            },
            rollupOptions: {
              output: {
                inlineDynamicImports: true,
              },
            },
          },
        });
      },
    },
  ],

  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,

    lib: {
      entry: resolve(__dirname, 'src/content.ts'),
      name: 'CyberLensContent',
      formats: ['iife'],
      fileName: () => 'content.js',
    },

    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
});
