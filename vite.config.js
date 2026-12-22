import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import portfolioImages from './scripts/portfolioImages.js'
import publicBuild from './scripts/publicBuild.js'
import deployment from './vercel.json'

const headers = deployment.headers.find(rule => rule.source === '/(.*)').headers

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), publicBuild(), portfolioImages()],
  preview: {
    headers: Object.fromEntries(headers.map(({ key, value }) => [key, value])),
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['react', 'react-dom', 'react-router-dom', 'framer-motion'],
          'icons': ['lucide-react'],
        }
      }
    },
    cssCodeSplit: true,
    minify: 'esbuild',
    reportCompressedSize: false,
  },
  server: {
    open: true
  }
})
