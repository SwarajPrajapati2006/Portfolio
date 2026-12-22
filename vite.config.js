import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import portfolioImages from './scripts/portfolioImages.js'
import publicBuild from './scripts/publicBuild.js'
import deployment from './vercel.json'

const headers = deployment.headers.find(rule => rule.source === '/(.*)').headers

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), publicBuild(), portfolioImages(), {
    name: 'canonical-pages',
    enforce: 'post',
    generateBundle(_, bundle) {
      const html = bundle['index.html'].source
      for (const {source, destination} of deployment.rewrites) {
        if (destination === '/index.html') continue
        this.emitFile({
          type: 'asset', fileName: destination.slice(1),
          source: html.replace(/(rel="canonical" href="|property="og:url" content=")https:\/\/swarajprajapati\.me\/"/g,
            '$1https://swarajprajapati.me' + source + '"')
        })
      }
    },
  }],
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
