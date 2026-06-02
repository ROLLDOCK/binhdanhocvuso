import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import zaloMiniApp from 'zmp-vite-plugin';

// Cấu trúc theo template Zalo Mini App (zmp): root = ./src, build ra ../www.
export default defineConfig({
  root: './src',
  base: '',
  plugins: [zaloMiniApp(), react()],
  build: {
    outDir: '../www',
    emptyOutDir: true,
    assetsInlineLimit: 0,
  },
});
