import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages sert la démo depuis /Projet_Web_StudyBox/
  base: process.env.VITE_BASE ?? '/',
  build: { target: 'es2022' },
  plugins: [react()],
})
