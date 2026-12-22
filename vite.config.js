import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { orders } from './server/orders.js'

function registerApi(server) {
  server.middlewares.use('/api', orders())
}

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('three/build/three.core.js')) return 'three-core'
        }
      }
    }
  },
  plugins: [react(), {
    name: 'forma-orders',
    configureServer: registerApi,
    configurePreviewServer: registerApi,
  }],
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.data/**'] } }
})
