import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Caminho relativo: o mesmo build serve a Vercel (raiz) e o GitHub Pages (subpasta)
  base: './',
})