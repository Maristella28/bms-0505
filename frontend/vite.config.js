import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    hmr: {
      overlay: false // Disable error overlay to prevent conflicts
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/sanctum': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    // Optimize build performance
    rollupOptions: {
      output: {
        // Manual chunk splitting for better caching
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          ui: ['@heroicons/react', '@mui/material', '@mui/icons-material', 'lucide-react'],
          charts: ['chart.js', 'react-chartjs-2', 'recharts'],
          utils: ['axios', 'react-toastify']
        }
      }
    },
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 1000
  },
  optimizeDeps: {
    // Pre-bundle dependencies for faster dev server startup
    include: [
      'react', 'react-dom', 'react-router-dom', 
      'axios', '@heroicons/react/24/solid', 
      'lucide-react', 'react-icons'
    ],
    // Force re-optimization when dependencies change
    force: true
  },
  // Clear cache on restart
  clearScreen: false
});