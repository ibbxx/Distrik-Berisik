import { intakeKinds, intakeStatuses } from '../src/lib/alliance-intake.ts'
import type { openPostgresIntakeStore } from './intake-postgres.ts'
import { randomUUID } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { createClient } from '@supabase/supabase-js'
import sharp, { type Sharp } from 'sharp'
import { z } from 'zod'
import { cmsMedia, photoVariantLimitKb } from '../src/content/cms.ts'
import { CmsError } from './cms-store.ts'
import type { openCmsStore } from './cms-store.ts'

const bucketName = 'distrik-editorial'
const sizes = [480, 960, 1600]
const uuidPattern = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
export const mediaPath = new RegExp('^/media/(' + uuidPattern + ')/(480|960|1600)\\.webp$')
const idSchema = z.uuid()
const revisionSchema = z.number().int().positive()
const publishSchema = z.object({
  revision: revisionSchema, releaseId: idSchema, cancelSchedule: z.boolean().default(false),
  scheduledAt: z.iso.datetime().nullable().default(null), restoreId: idSchema.optional(),
  note: z.string().trim().max(400).default('')
}).refine(value => !(value.restoreId && value.scheduledAt))

export async function readCmsBody(req: IncomingMessage, limit: number) {
  if (Number(req.headers['content-length']) > limit) throw new CmsError(413, 'Ukuran data melebihi batas.')
  let length = 0
  const parts: Buffer[] = []
  for await (const part of req.iterator({ destroyOnReturn: false })) {
    length += part.length
    if (length > limit) throw new CmsError(413, 'Ukuran data melebihi batas.')
    parts.push(part)
  }
  return Buffer.concat(parts)
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw new CmsError(415, 'Gunakan format JSON.')
  const body = await readCmsBody(req, 4 * 1024 * 1024)
  try { return JSON.parse(body.toString('utf8')) } catch { throw new CmsError(400, 'Data kiriman tidak valid.') }
}

export function sendJson(res: ServerResponse, status: number, value: object) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
  res.end(JSON.stringify(value))
}

export type CmsStore = ReturnType<typeof openCmsStore>
export type CmsServices = {
  identify: (token: string) => Promise<string | null>
  upload: (input: Buffer, name: string) => Promise<{ id: string; name: string; width: number; height: number }>
  remove: (id: string) => Promise<void>
  previewUrls: (ids: string[]) => Promise<Record<string, string>>
  download: (id: string, width: number) => Promise<Blob | null>
}

async function encodePhotoVariant(source: Sharp, width: number) {
  let height = 2000
  let quality = 82

  while (true) {
    const variant = await source.clone()
      .resize({ width, height, fit: 'inside', withoutEnlargement: true })
      .webp({ quality }).toBuffer({ resolveWithObject: true })
    if (variant.data.byteLength <= photoVariantLimitKb * 1000) return variant

    if (quality === 82) {
      quality = 62
      continue
    }

    const { width: actualWidth, height: actualHeight } = variant.info
    if (actualWidth === 1 && actualHeight === 1) throw new Error('Photo exceeds size limit')
    width = Math.max(1, Math.floor(actualWidth * 0.8))
    height = Math.max(1, Math.floor(actualHeight * 0.8))
  }
}

export function supabaseCmsServices(url: string, publishableKey: string, secretKey: string): CmsServices {
  const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
  const auth = createClient(url, publishableKey, options).auth
  const bucket = createClient(url, secretKey, options).storage.from(bucketName)

  async function remove(id: string) {
    const result = await bucket.remove(sizes.map(width => id + '/' + width + '.webp'))
    if (result.error) throw new CmsError(503, 'Penyimpanan foto sedang tidak tersedia.')
  }

  return {
    async identify(token) {
      const { data, error } = await auth.getUser(token)
      if (error && (error.status ?? 500) >= 500) throw new CmsError(503, 'Layanan masuk sedang tidak tersedia.')
      return error ? null : data.user?.id ?? null
    },
    async upload(input, name) {
      let asset: Omit<Awaited<ReturnType<CmsServices['upload']>>, 'id'>
      let variants: Awaited<ReturnType<typeof encodePhotoVariant>>[]
      try {
        const source = sharp(input, { limitInputPixels: 24_000_000, failOn: 'error' })
        const metadata = await source.metadata()
        if (!metadata.format || !['jpeg', 'png', 'webp'].includes(metadata.format) || (metadata.pages ?? 1) > 1) {
          throw new Error('Unsupported format')
        }
        const rotated = source.rotate()
        variants = await Promise.all(sizes.map(width => encodePhotoVariant(rotated, width)))
        const { width, height } = variants[variants.length - 1].info
        asset = { name, width, height }
      } catch {
        throw new CmsError(422, 'Gunakan foto JPEG, PNG, atau WebP yang valid hingga 24 megapiksel.')
      }
      const id = randomUUID()
      const results = await Promise.allSettled(sizes.map(async (width, index) => {
        const response = await bucket.upload(id + '/' + width + '.webp', variants[index].data, { contentType: 'image/webp', upsert: false })
        if (response.error) throw response.error
      }))
      if (results.some(result => result.status === 'rejected')) {
        await remove(id).catch(() => console.error('CMS gagal membersihkan unggahan yang terputus.'))
        throw new CmsError(503, 'Unggahan belum selesai. Coba kembali.')
      }
      return { id, ...asset }
    },
    remove,
    async previewUrls(ids) {
      if (!ids.length) return {}
      const { data, error } = await bucket.createSignedUrls(ids.map(id => id + '/960.webp'), 600)
      if (error) throw new CmsError(503, 'Pratinjau foto sedang tidak tersedia.')
      return Object.fromEntries((data ?? []).flatMap(item =>
        item.path && item.signedUrl ? [[item.path.split('/')[0], item.signedUrl]] : []))
    },
    async download(id, width) {
      const result = await bucket.download(id + '/' + width + '.webp')
      return result.data
    }
  }
}

export function createCmsApi(store: CmsStore, services: CmsServices, uploadLimitMb: number, intakeReview?: ReturnType<typeof openPostgresIntakeStore>) {
  return async (req: IncomingMessage, res: ServerResponse, url: URL, origin: string) => {
    try {
      if (req.headers.origin && req.headers.origin !== origin) throw new CmsError(403, 'Buka panel dari alamat situs ini.')
      const token = /^Bearer (\S+)$/.exec(req.headers.authorization ?? '')?.[1]
      const actor = token ? await services.identify(token) : null
      if (!actor) throw new CmsError(401, 'Masuk untuk membuka panel admin.')
      if (!(await store.authorize(actor))) throw new CmsError(403, 'Akun ini belum memiliki akses admin.')

      const method = req.method
      const path = url.pathname.slice('/api/admin/'.length)
      if (path === 'intake' || path.startsWith('intake/')) {
        if (!intakeReview) throw new CmsError(503, 'Antrean belum terhubung.')
        if (path === 'intake' && method === 'GET') {
          const query = z.object({
            kind: z.enum(intakeKinds).nullable(), status: z.enum(intakeStatuses).nullable(),
            page: z.coerce.number().int().min(1).max(10_000)
          }).parse({ kind: url.searchParams.get('kind'), status: url.searchParams.get('status'), page: url.searchParams.get('page') ?? 1 })
          const rows = await intakeReview.listPage(query.kind, query.status, (query.page - 1) * 50)
          return sendJson(res, 200, { rows: rows.slice(0, 50), more: rows.length > 50 })
        }
        const match = new RegExp('^intake/(' + uuidPattern + ')$').exec(path)
        if (match && method === 'GET') {
          const row = await intakeReview.find(match[1])
          if (!row) throw new CmsError(404, 'Kiriman tidak ditemukan.')
          return sendJson(res, 200, { row })
        }
        if (match && method === 'PATCH') {
          const { status } = z.object({ status: z.enum(intakeStatuses) }).parse(await readJson(req))
          if (!(await intakeReview.update(match[1], status))) throw new CmsError(404, 'Kiriman tidak ditemukan.')
          return sendJson(res, 200, { status })
        }
      }

      if (path === 'draft' && method === 'GET') return sendJson(res, 200, await store.draft(actor))
      if (path === 'published' && method === 'GET') return sendJson(res, 200, await store.publicVersion())
      if (path === 'draft' && method === 'PUT') {
        const input = z.object({ revision: revisionSchema, snapshot: z.unknown() }).parse(await readJson(req))
        return sendJson(res, 200, await store.saveDraft(input.revision, input.snapshot))
      }
      if (path === 'preview' && method === 'GET') {
        const workspace = await store.draft(actor)
        return sendJson(res, 200, { ...workspace, images: await services.previewUrls([...new Set(cmsMedia(workspace.draft).map(image => image.assetId))]) })
      }
      if (path === 'publish' && method === 'POST') {
        const input = publishSchema.parse(await readJson(req))
        return sendJson(res, 201, await store.publish(actor, {
          ...input, scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null
        }))
      }
      if (path === 'releases' && method === 'GET') return sendJson(res, 200, { releases: await store.listReleases() })
      const scheduled = new RegExp('^schedule/(' + uuidPattern + ')$').exec(path)
      if (scheduled && method === 'DELETE') {
        await store.cancelSchedule(scheduled[1])
        return sendJson(res, 200, { cancelled: true })
      }
      if (path === 'media' && method === 'GET') {
        const assets = await store.listMedia()
        return sendJson(res, 200, { assets, images: await services.previewUrls(assets.map(asset => asset.id)) })
      }
      if (path === 'media' && method === 'POST') {
        const rawName = url.searchParams.get('name') ?? ''
        const name = rawName.replace(/[\x00-\x1f\x7f]/g, '').slice(0, 200).trim() || 'Foto editorial'
        const asset = await services.upload(await readCmsBody(req, uploadLimitMb * 1024 * 1024), name)
        try { await store.addMedia(asset) } catch (error) {
          await services.remove(asset.id).catch(() => console.error('CMS gagal membersihkan foto tanpa metadata.'))
          throw error
        }
        const images = await services.previewUrls([asset.id]).catch(() => ({}))
        return sendJson(res, 201, { asset: { ...asset, createdAt: new Date().toISOString() }, images })
      }
      const media = new RegExp('^media/(' + uuidPattern + ')$').exec(path)
      if (media && method === 'DELETE') {
        await store.deleteMedia(media[1], () => services.remove(media[1]))
        return sendJson(res, 200, { deleted: true })
      }
      return sendJson(res, 404, { error: 'Aksi admin tidak ditemukan.' })
    } catch (error) {
      if (error instanceof CmsError) {
        if (error.status === 413) res.setHeader('Connection', 'close')
        return sendJson(res, error.status, { error: error.message })
      }
      if (error instanceof z.ZodError) return sendJson(res, 422, { error: 'Periksa kembali isian yang dikirim.' })
      const failure = error instanceof Error ? error : null
      const code = failure && 'code' in failure && typeof failure.code === 'string' && /^[A-Z0-9_]+$/.test(failure.code) ? failure.code : undefined
      console.error('CMS gagal memproses permintaan.', req.method, failure?.name ?? 'UnknownError', code ?? '')
      return sendJson(res, 503, { error: 'Panel sedang tidak tersedia. Coba kembali.' })
    }
  }
}
