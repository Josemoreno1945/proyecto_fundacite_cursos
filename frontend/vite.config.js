import react from '@vitejs/plugin-react'
import { defineConfig, transformWithOxc } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // Permite que Vite 8 (Oxc/Rolldown) procese sintaxis JSX en archivos .js
    {
      name: 'treat-js-as-jsx',
      enforce: 'pre',
      async transform(code, id) {
        if (id.includes('src') && id.endsWith('.js')) {
          return transformWithOxc(code, id, { lang: 'jsx' })
        }
      },
    },
    react(),
  ],
  optimizeDeps: {
    // Permite que el escáner de dependencias de Rolldown reconozca JSX en archivos .js
    rolldownOptions: {
      moduleTypes: {
        '.js': 'jsx',
      },
    },
  },
})
