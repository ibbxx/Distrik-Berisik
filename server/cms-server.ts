import { createServer } from 'node:http'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { cmsMedia, cmsPublicPaths, cmsText, entryBases, homePhotoSizes, mediaUrl, photoSrcSet, resolveCmsRoute, retiredCmsDestination, routedCollections, seedCms, visibleEntries } from '../src/content/cms.ts'
import type { CmsSnapshot } from '../src/content/cms.ts'
import { BRAND, missingPage, normalizePath } from '../src/content/site.ts'
import { createCmsApi, mediaPath, sendJson, supabaseCmsServices } from './cms-http.ts'
import type { CmsServices, CmsStore } from './cms-http.ts'
import { openCmsStore } from './cms-store.ts'
import { createIntakeMiddleware } from './intake-http.ts'
import type { openPostgresIntakeStore } from './intake-postgres.ts'
import { intakeEndpoint } from '../src/lib/alliance-intake.ts'
import { isSiteListKey, siteLists } from '../src/content/site-lists.ts'

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, letter => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[letter]!)
const jsonScript = (value: unknown) => JSON.stringify(value).replaceAll('<', '\\u003c')

function withFavicon(html: string, favicon: CmsSnapshot['photos'][string] | undefined) {
  return favicon ? html.replace(/<link rel="icon"[^>]*>/,
    '<link rel="icon" type="image/webp" href="' + mediaUrl(favicon.assetId, 480) + '">') : html
}
const mimeTypes = {
  '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml'
}

function publicSnapshot(source: CmsSnapshot) {
  const snapshot = structuredClone(source)
  for (const key of Object.keys(snapshot.collections) as (keyof typeof snapshot.collections)[]) {
    snapshot.collections[key] = visibleEntries(snapshot, key)
      .filter(item => key !== 'creators' || item.creator?.consent)
      .map(item => ({ ...item, creator: item.creator ? { ...item.creator, consent: false } : undefined }))
  }
  return snapshot
}

function retiredRoutes(snapshot: CmsSnapshot) {
  const redirects = new Map<string, string>()
  for (const collection of routedCollections) {
    for (const entry of snapshot.collections[collection]) {
      if (!entry.archived && !entry.program?.inDevelopment) continue
      const path = entryBases[collection] + entry.slug
      const destination = retiredCmsDestination(snapshot, path)
      if (destination) redirects.set(path, destination)
    }
  }
  return redirects
}

function pageSnapshot(snapshot: CmsSnapshot, pathname: string): CmsSnapshot {
  const collections = { ...snapshot.collections }
  for (const key of routedCollections) {
    collections[key] = collections[key].map(item => entryBases[key] + item.slug === pathname ? item : {
      ...item, description: item.description.slice(0, 1200), blocks: [], sources: [], related: [], corrections: [], disclosure: ''
    })
  }
  const lists = snapshot.lists && Object.fromEntries(Object.entries(snapshot.lists).filter(([key]) =>
    isSiteListKey(key) && (siteLists[key].paths as readonly string[]).includes(pathname)))
  return { ...snapshot, collections, lists }
}

export function createCmsRuntime(env: NodeJS.ProcessEnv, ca?: Buffer): { store?: CmsStore; services?: CmsServices } {
  const { CMS_DATABASE_URL, SUPABASE_CMS_SECRET_KEY, VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY } = env
  if (!CMS_DATABASE_URL) return {}
  if (!VITE_SUPABASE_URL || !VITE_SUPABASE_PUBLISHABLE_KEY || !SUPABASE_CMS_SECRET_KEY) {
    throw new Error('URL proyek, publishable key, dan SUPABASE_CMS_SECRET_KEY diperlukan untuk mengaktifkan CMS.')
  }
  const services = supabaseCmsServices(VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, SUPABASE_CMS_SECRET_KEY)
  return { services, store: openCmsStore(CMS_DATABASE_URL, ca) }
}

type CmsServerOptions = {
  origin: string | ((request: IncomingMessage) => string)
  directory?: string; indexing?: boolean; store?: CmsStore; services?: CmsServices
  template?: string
  intakeWriter?: ReturnType<typeof openPostgresIntakeStore>; intakeReview?: ReturnType<typeof openPostgresIntakeStore>
  uploadLimitMb?: number
  development?: { template: () => Promise<string>; transformHtml: (pathname: string, html: string) => Promise<string> }
}

export async function createCmsServer(options: CmsServerOptions) {
  return createServer(await createCmsRequestHandler(options))
}

export async function createCmsRequestHandler(options: CmsServerOptions) {
  const directory = resolve(options.directory ?? 'dist')
  const { development, services, store, uploadLimitMb = 12 } = options
  const template = options.template ?? (development ? '' : await readFile(resolve(directory, 'index.html'), 'utf8'))
  const api = store && services ? createCmsApi(store, services, uploadLimitMb, options.intakeReview) : null
  let lastVersion: { id: string; snapshot: CmsSnapshot } | undefined
  let publicVersion: typeof seedVersion | undefined
  let versionCheck: Promise<NonNullable<typeof publicVersion>> | undefined
  const seedVersion = { id: 'seed', snapshot: publicSnapshot(seedCms), images: new Set<string>(), redirects: retiredRoutes(seedCms) }

  function getVersion() {
    if (!store) return Promise.resolve(seedVersion)
    versionCheck ??= store.publicVersion(lastVersion).then(version => {
      lastVersion = version
      if (publicVersion?.id === version.id) return publicVersion
      const snapshot = publicSnapshot(version.snapshot)
      publicVersion = { id: version.id, snapshot, images: new Set(cmsMedia(snapshot).map(image => image.assetId)), redirects: retiredRoutes(version.snapshot) }
      return publicVersion
    }).finally(() => { versionCheck = undefined })
    return versionCheck
  }

  async function getPageVersion() {
    try { return await getVersion() } catch (error) {
      if (publicVersion) return publicVersion
      if (development) return seedVersion
      throw error
    }
  }

  async function serve(req: IncomingMessage, res: ServerResponse) {
    const origin = typeof options.origin === 'string' ? options.origin : options.origin(req)
    const url = new URL(req.url ?? '/', origin)
    const pathname = url.pathname
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')

    if (pathname === '/api/admin/status' && req.method === 'GET') return sendJson(res, 200, { available: Boolean(api), uploadLimitMb })
    if (pathname.startsWith('/api/admin/')) {
      if (api) return api(req, res, url, origin)
      return sendJson(res, 503, { error: 'Panel admin belum tersedia. Coba lagi nanti.' })
    }
    if (pathname === intakeEndpoint) {
      if (!api || !options.intakeWriter) {
        if (req.method === 'GET') return sendJson(res, 200, { mode: 'disabled' })
        return sendJson(res, 503, { error: 'Penerimaan sementara tidak tersedia. Coba lagi nanti.' })
      }
      return createIntakeMiddleware(options.intakeWriter, 'live', origin)(req, res, () => {
        sendJson(res, 404, { error: 'Rute tidak ditemukan.' })
      })
    }
    if (pathname.startsWith('/api/')) return sendJson(res, 404, { error: 'Rute tidak ditemukan.' })
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD')
      return sendJson(res, 405, { error: 'Metode tidak didukung.' })
    }
    const isHead = req.method === 'HEAD'

    if (pathname.startsWith('/assets/')) {
      const assetRoot = resolve(directory, 'assets') + sep
      const asset = resolve(directory, '.' + pathname)
      if (!asset.startsWith(assetRoot)) return sendJson(res, 404, { error: 'Aset tidak ditemukan.' })
      const file = await readFile(asset).catch(() => undefined)
      if (!file) return sendJson(res, 404, { error: 'Aset tidak ditemukan.' })
      res.writeHead(200, { 'Content-Type': mimeTypes[extname(asset) as keyof typeof mimeTypes] ?? 'application/octet-stream', 'Cache-Control': 'public, max-age=31536000, immutable' })
      return res.end(isHead ? undefined : file)
    }

    const photo = mediaPath.exec(pathname)
    if (pathname.startsWith('/media/')) {
      const start = performance.now()
      if (photo && services && (await getVersion()).images.has(photo[1])) {
        const checkedAt = performance.now()
        const headers = { 'Cache-Control': 'public, no-cache', 'ETag': '"' + photo[1] + '-' + photo[2] + '"' }
        const candidates = req.headers['if-none-match']?.split(',').map(tag => tag.trim().replace(/^W\//, '')) ?? []
        // Asset variants are immutable and are validated against the current release before reuse.
        if (candidates.includes(headers.ETag)) {
          res.setHeader('Server-Timing', 'version;dur=' + (checkedAt - start).toFixed(1))
          res.writeHead(304, headers)
          return res.end()
        }
        const blob = await services.download(photo[1], Number(photo[2]))
        if (blob) {
          res.setHeader('Server-Timing', 'version;dur=' + (checkedAt - start).toFixed(1) + ', storage;dur=' + (performance.now() - checkedAt).toFixed(1))
          if (candidates.includes('*')) {
            res.writeHead(304, headers)
            return res.end()
          }
          res.writeHead(200, { ...headers, 'Content-Type': 'image/webp' })
          return res.end(isHead ? undefined : Buffer.from(await blob.arrayBuffer()))
        }
      }
      return sendJson(res, 404, { error: 'Foto tidak ditemukan.' })
    }

    const admin = pathname === '/admin' || pathname.startsWith('/admin/')
    if (admin) {
      const source = development ? await development.template() : template
      const version = await getPageVersion().catch(() => undefined)
      const logo = version?.snapshot.photos['admin-login-logo']
      const branding = logo ? '<meta name="db-login-logo" content="' + mediaUrl(logo.assetId, 480) + '">' : ''
      const html = withFavicon(source, version?.snapshot.photos.favicon)
        .replace('</head>', '<meta name="robots" content="noindex,nofollow">' + branding + '</head>')
      const document = development && !isHead ? await development.transformHtml(pathname, html) : html
      const authOrigin = !development && process.env.VITE_SUPABASE_URL ? new URL(process.env.VITE_SUPABASE_URL).origin : ''
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow',
        ...(!development && { 'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' " + authOrigin +
          "; img-src 'self' data: blob: " + authOrigin + "; frame-ancestors 'self'; base-uri 'none'; object-src 'none'; form-action 'self'" })
      })
      return res.end(isHead ? undefined : document)
    }

    const { id, snapshot, redirects } = await getPageVersion()
    if (pathname === '/sitemap.xml') {
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'no-cache' })
      const paths = cmsPublicPaths(snapshot)
      return res.end(isHead ? undefined : '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        paths.map(path => '<url><loc>' + escapeHtml(new URL(path, origin).href) + '</loc></url>').join('') + '</urlset>')
    }

    const normalized = normalizePath(pathname)
    const route = resolveCmsRoute(snapshot, normalized)
    const destination = route ? (normalized !== pathname ? normalized : undefined) : redirects.get(normalized) ?? retiredCmsDestination(snapshot, normalized)
    if (destination) {
      res.writeHead(route ? 301 : 302, { Location: destination + url.search, 'Cache-Control': 'no-cache' })
      return res.end()
    }
    const brand = cmsText(snapshot, 'Navigasi', BRAND)
    const title = route?.seo.title || (normalized === '/' ? brand : (route?.title ?? missingPage.title) + ' — ' + brand)
    const description = route?.seo.description || route?.description || missingPage.description
    const canonical = new URL(normalized, origin).href
    const socialImage = route?.seo.image
    const hero = normalized === '/' ? snapshot.photos['hero-portrait'] : null
    const head = [
      hero ? '<link rel="preload" as="image" fetchpriority="high" imagesrcset="' + escapeHtml(photoSrcSet(hero)) + '" imagesizes="' + homePhotoSizes + '">' : '',
      route ? '<link rel="canonical" href="' + escapeHtml(canonical) + '">' : '',
      route && options.indexing ? '' : '<meta name="robots" content="noindex,follow">',
      '<meta property="og:title" content="' + escapeHtml(title) + '">',
      '<meta property="og:description" content="' + escapeHtml(description) + '">',
      socialImage ? '<meta property="og:image" content="' + escapeHtml(new URL(mediaUrl(socialImage.assetId), origin).href) + '">' : ''
    ].join('')
    const source = development ? await development.template() : template
    const html = withFavicon(source, snapshot.photos.favicon)
      .replace('<html lang="id">', '<html lang="' + (route?.language ?? 'id') + '">')
      .replace(/<title>[^<]*<\/title>/, () => '<title>' + escapeHtml(title) + '</title>')
      .replace(/<meta name="description"[^>]*>/, () => '<meta name="description" content="' + escapeHtml(description) + '">')
      .replace('</head>', () => head + '</head>')
      .replace('</body>', () => '<script id="db-cms" type="application/json">' + jsonScript(pageSnapshot(snapshot, normalized)) + '</script></body>')
    const document = development && !isHead ? await development.transformHtml(pathname, html) : html
    res.writeHead(route ? 200 : 404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Version': id })
    return res.end(isHead ? undefined : document)
  }

  return (req: IncomingMessage, res: ServerResponse) =>
    serve(req, res).catch(error => {
      console.error('Situs gagal memproses permintaan.', error instanceof Error ? error.name : 'UnknownError')
      if (res.headersSent) return res.destroy()
      res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '30', 'Cache-Control': 'no-store' })
      res.end('Distrik Berisik sedang tidak tersedia. Coba kembali sebentar lagi.')
    })
}
