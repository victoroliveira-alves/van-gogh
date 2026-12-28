import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Caminhos relativos: o site funciona em qualquer pasta (inclusive no GitHub Pages)
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    // O three.js fica num arquivo separado, carregado só depois do texto
    chunkSizeWarningLimit: 1200,
  },
})
