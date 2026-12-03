import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { createGeminiMiddleware } from './server/gemini.js'

export default defineConfig(({ mode }) => {
  // loadEnv with an empty prefix reads server-only variables too. They stay in
  // Node (Vite config + middleware) and are never bundled into the client.
  const env = loadEnv(mode, process.cwd(), '')
  const analyzeImage = createGeminiMiddleware({
    apiKey: env.GEMINI_API_KEY,
    model: env.GEMINI_MODEL,
  })

  const geminiApi = {
    name: 'auto3d-gemini-api',
    configureServer(server) {
      server.middlewares.use('/api/analyze-image', analyzeImage)
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/analyze-image', analyzeImage)
    },
  }

  return {
    plugins: [react(), geminiApi],
    assetsInclude: ['**/*.glb', '**/*.hdr'],
    server: {
      fs: {
        // The original Sketchfab model stays in /source at the project root.
        allow: ['..'],
      },
    },
    build: {
      chunkSizeWarningLimit: 2000,
      rollupOptions: {
        input: {
          main: fileURLToPath(new URL('./index.html', import.meta.url)),
          prototype: fileURLToPath(new URL('./prototype/index.html', import.meta.url)),
        },
      },
    },
  }
})
