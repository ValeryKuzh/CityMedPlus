import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Символ '@' ведет в папку 'src'
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000, // Запускаем на 3000 порту по привычке
    open: true,  // Автоматически открывать браузер
  },
})