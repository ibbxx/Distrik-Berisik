import type { IncomingMessage, ServerResponse } from 'node:http'
import { sendJson } from '../server/cms-http.ts'
import { createCmsRequestHandler, createCmsRuntime } from '../server/cms-server.ts'
import { createIntakeRuntime } from '../server/intake-postgres.ts'
import { html, supabaseCa } from '../server/vercel-assets.mjs'

const routeParam = '__distrik_path'
const production = process.env.VERCEL_ENV === 'production'
const domainOrigins = [
  production ? process.env.VERCEL_PROJECT_PRODUCTION_URL : process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL
].filter(Boolean).map(host => 'https://' + host)
const origins = [process.env.PUBLIC_ORIGIN, ...domainOrigins].filter((value): value is string => Boolean(value))
  .map(value => new URL(value))
const canonical = origins[0]?.origin

let ready: ReturnType<typeof createCmsRequestHandler> | undefined

async function initialize(fallbackOrigin: string) {
  const database = URL.parse(process.env.CMS_DATABASE_URL ?? '')
  const certPath = database?.searchParams.get('sslrootcert')
  const useBundledCa = database?.hostname.endsWith('.pooler.supabase.com') &&
    (certPath === null || certPath === 'server/certs/supabase-prod-ca-2021.crt')
  let runtime
  if (database && useBundledCa) {
    database.searchParams.delete('sslrootcert')
    runtime = createCmsRuntime({ ...process.env, CMS_DATABASE_URL: database.href }, Buffer.from(supabaseCa))
  } else {
    runtime = createCmsRuntime(process.env)
  }
  return createCmsRequestHandler({
    ...runtime,
    ...createIntakeRuntime(process.env, Buffer.from(supabaseCa)),
    template: html,
    origin: request => origins.find(origin => origin.host === request.headers.host?.toLowerCase())?.origin ?? fallbackOrigin,
    indexing: production && process.env.PUBLIC_INDEXING === 'true',
    uploadLimitMb: 4
  })
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!canonical) return sendJson(res, 503, { error: 'URL deployment belum dikonfigurasi.' })

  const url = new URL(req.url ?? '/', canonical)
  const path = url.searchParams.get(routeParam)
  if (url.pathname === '/api/site') {
    if (path === null) return sendJson(res, 404, { error: 'Rute tidak ditemukan.' })
    url.pathname = '/' + path.replace(/^\/+/, '')
  }
  url.searchParams.delete(routeParam)
  req.url = url.pathname + url.search

  try {
    ready ??= initialize(canonical)
    await (await ready)(req, res)
  } catch {
    ready = undefined
    if (res.headersSent) return res.destroy()
    return sendJson(res, 503, { error: 'Server situs belum tersedia. Periksa konfigurasi deployment.' })
  }
}
