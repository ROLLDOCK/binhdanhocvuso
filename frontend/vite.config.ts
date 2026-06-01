import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import path from 'path';

// Proxy /api, /uploads, /socket.io -> backend :5000 (pattern theo doanthanhnien).
// KHÔNG set VITE_API_URL -> frontend dùng /api tương đối, chạy được cả localhost lẫn LAN.
export default defineConfig({
  plugins: [react(), tailwind()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@shared': path.resolve(__dirname, '../shared'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    fs: { allow: ['..'] },
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/uploads': { target: 'http://localhost:5000', changeOrigin: true, secure: false },
      '/socket.io': { target: 'http://localhost:5000', changeOrigin: true, secure: false, ws: true },
    },
  },
});
