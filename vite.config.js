import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    // './' = path relatif, jadi jalan di https://user.github.io/nama-repo/ maupun domain custom
    base: './',
    plugins: [react()],
    build: {
      chunkSizeWarningLimit: 900,
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom'],
            'vendor-recharts': ['recharts'],
            'vendor-ocr': ['tesseract.js'],
            'vendor-qr': ['jsqr'],
            'vendor-icons': ['lucide-react'],
          },
        },
      },
    },
  };
});
