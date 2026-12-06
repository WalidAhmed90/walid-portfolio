import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// base './' keeps asset paths relative so the build works on GitHub Pages.
// Two pages: index.html (WalidOS phone) and desk.html (Developer's Desk room).
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        desk: resolve(import.meta.dirname, 'desk.html'),
      },
    },
  },
})
