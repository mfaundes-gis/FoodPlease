import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Configuracion minima de Vite (la app original exportada de Figma Make traia mas plugins).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
})
