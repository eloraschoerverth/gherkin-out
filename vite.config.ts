import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  // Vue doesn't know the native <search> element yet.
  plugins: [vue({ template: { compilerOptions: { isCustomElement: tag => tag === 'search' } } })],
})
