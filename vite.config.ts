import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

import { adEnv } from './scripts/ad-env.mjs';
export default defineConfig(({ mode }) => ({
  define: { 'import.meta.env.VITE_ADMOB_LIVE': JSON.stringify(String(adEnv(mode).live)) },
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@core': path.resolve(__dirname, './src/core'),
      '@games': path.resolve(__dirname, './src/games'),
    },
  },
  server: {
    port: 5173,
    host: true,
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          r3f: ['@react-three/fiber', '@react-three/drei'],
        },
      },
    },
  },
}));
