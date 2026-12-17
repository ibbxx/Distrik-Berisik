import { fileURLToPath, URL } from 'node:url'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, extname, join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { documentTitle, missingPage, pageMetadata } from './src/content/site'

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

const localCms: Plugin = {
  name: 'distrik-berisik-local-cms',
  apply: 'serve',
  async configureServer(server) {
    const { createCmsRuntime, createCmsRequestHandler } = await import('./server/cms-server.ts')
    const { createIntakeRuntime } = await import('./server/intake-postgres.ts')
    const env = loadEnv(server.config.mode, server.config.envDir, [
      'CMS_DATABASE_URL', 'SUPABASE_CMS_SECRET_KEY', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY',
      'PUBLIC_INTAKE_ENABLED', 'DATABASE_URL', 'ALLIANCE_REVIEW_DATABASE_URL'
    ])
    let runtime: ReturnType<typeof createCmsRuntime> = {}
    try {
      runtime = createCmsRuntime(env)
    } catch {
      server.config.logger.warn('CMS lokal belum aktif. Periksa koneksi Postgres dan konfigurasi Supabase di .env.')
    }
    const intake = createIntakeRuntime(env)
    const protocol = server.config.server.https ? 'https://' : 'http://'
    const handle = await createCmsRequestHandler({
      ...runtime,
      ...intake,
      origin: request => new URL(protocol + request.headers.host).origin,
      development: {
        template: () => readFile(join(server.config.root, 'index.html'), 'utf8'),
        transformHtml: (pathname, html) => server.transformIndexHtml(pathname, html)
      }
    })
    server.httpServer?.once('close', () => { void Promise.all([runtime.store?.close(), intake.intakeWriter?.close(), intake.intakeReview?.close()]) })
    server.middlewares.use((req, res, next) => {
      const path = req.url?.split('?')[0] ?? ''
      const api = path.startsWith('/api/admin/') || (path === '/api/alliance-intake' &&
        (server.config.mode !== 'intake' || Boolean(runtime.store && intake.intakeWriter)))
      const pageRequest = req.method === 'GET' || req.method === 'HEAD'
      const page = pageRequest && (path === '/admin' || path.startsWith('/admin/') || path === '/sitemap.xml' ||
        (req.headers.accept?.includes('text/html') && path.startsWith('/') && !path.startsWith('//') &&
          !path.startsWith('/@') && !path.startsWith('/__') && !path.startsWith('/api/') && !extname(path)))
      if (!api && !path.startsWith('/media/') && !page) return next()
      const host = req.headers.host ?? ''
      const local = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host) &&
        ['::1', '127.0.0.1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '')
      if (!local) {
        if (!api) return next()
        res.writeHead(403, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
        return res.end(JSON.stringify({ error: 'Buka panel admin dari localhost.' }))
      }
      handle(req, res)
    })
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
  plugins: [react(), tailwindcss(), staticPages, localCms, localIntake],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  }
})
