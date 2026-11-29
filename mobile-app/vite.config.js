import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath } from 'node:url'

const envDir = fileURLToPath(new URL('..', import.meta.url))
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, envDir, '')
  if (mode === 'android') {
    const server = URL.parse(env.VITE_ANDROID_API_URL || '')
    if (!server || !['http:', 'https:'].includes(server.protocol) || server.username ||
        server.password || server.search || server.hash ||
        ['localhost', '127.0.0.1', '0.0.0.0', '[::1]'].includes(server.hostname)) {
      throw new Error('Set VITE_ANDROID_API_URL in the root .env to an HTTP(S) server address reachable from Android.')
    }
  }
  const target = 'http://127.0.0.1:' + (env.PORT || 3000)
  const outDir = mode === 'android' ? 'dist-android' : mode === 'local-web' ? 'dist/local-web' : 'dist'
  return { envDir, build: { outDir },
    server: { proxy: { '/api': target, '/socket.io': { target, ws: true } } } }
})

