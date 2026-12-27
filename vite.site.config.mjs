import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  root: resolve(rootDir, 'site'),
  base: '/skills/',
  build: {
    outDir: resolve(rootDir, 'site-dist'),
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        main: resolve(rootDir, 'site/index.html'),
        plasticineDesign: resolve(rootDir, 'site/skills/plasticine-design/index.html'),
        designs: resolve(rootDir, 'site/designs/index.html')
      }
    }
  },
  server: {
    port: 5300,
    strictPort: true
  },
  preview: {
    port: 5301,
    strictPort: true
  }
})
