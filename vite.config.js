import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
    // Prerender uses Vite in middleware mode. Use the same scope IDs and
    // include route styles in the initial HTML, even without JavaScript.
    plugins: [vue({ features: { componentIdGenerator: 'filepath' } })],
    build: { cssCodeSplit: false },
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    server: {
        port: 3000,
        host: '127.0.0.1',
        open: 'http://127.0.0.1:3000'
    }
})

