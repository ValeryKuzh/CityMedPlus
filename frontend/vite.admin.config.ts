import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// Админка — отдельное приложение со своей сборкой (dist-admin), на сервере — поддомен admin.citymedplus.by.
// Код общий с сайтом (src/shared, src/entities), но в бандл публичного сайта админка не попадает.
export default defineConfig({
  base: '/admin/',
  root: path.resolve(__dirname, 'admin'),
  envDir: __dirname,
  publicDir: path.resolve(__dirname, 'public'),
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: path.resolve(__dirname, 'dist-admin'),
    emptyOutDir: true,
  },
  server: {
    port: 3001,
    strictPort: true,
  },
})
