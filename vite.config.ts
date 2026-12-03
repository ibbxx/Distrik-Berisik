import { fileURLToPath, URL } from 'node:url'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { documentTitle, missingPage, pageMetadata } from './content/site'

const escapeHtml = (value: string) => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')

const staticPages: Plugin = {
  name: 'distrik-berisik-static-pages',
  apply: 'build',
  async writeBundle({ dir }) {
    if (!dir) return

    const template = await readFile(join(dir, 'index.html'), 'utf8')
    const pages = [
      ...pageMetadata.map(page => ({ ...page, file: join(dir, page.path, 'index.html') })),
      { ...missingPage, file: join(dir, '404.html') }
    ]

    await Promise.all(pages.map(async ({ file, title, description }) => {
      const html = template
        .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(documentTitle(title))}</title>`)
        .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${escapeHtml(description)}" />`)

      await mkdir(dirname(file), { recursive: true })
      await writeFile(file, html)
    }))
  }
}

const localIntake: Plugin = {
  name: 'distrik-berisik-local-intake',
  apply(_config, env) {
    return env.command === 'serve' && env.mode === 'intake'
  },
  async configureServer(server) {
    const { createIntakeMiddleware } = await import('./server/intake-http.ts')
    const { DATABASE_URL } = loadEnv(server.config.mode, server.config.envDir, 'DATABASE_URL')
    const store = DATABASE_URL
      ? (await import('./server/intake-postgres.ts')).openPostgresIntakeStore(DATABASE_URL)
      : await (await import('./server/intake-store.ts')).openIntakeStore()
    server.httpServer?.once('close', () => { void store.close() })
    server.middlewares.use(createIntakeMiddleware(store, DATABASE_URL ? 'postgres' : 'local'))
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), staticPages, localIntake],
  resolve: {
    alias: { '@': fileURLToPath(new URL('.', import.meta.url)) }
  }
})
