import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwind()],
  define: { 'import.meta.env.VITE_APP_MODE': JSON.stringify(mode === 'demo' ? 'demo' : 'local') },
  server: mode === 'demo' ? undefined : {
    proxy: { '/api': `http://127.0.0.1:${process.env.CMTS_API_PORT ?? 8787}` },
  },
  test: {
    include: ['src/**/*.test.ts', 'server/**/*.test.ts'],
    coverage: { include: ['src/domain/rules.ts', 'src/domain/permissions.ts', 'src/domain/extraction.ts'] },
  },
}))
