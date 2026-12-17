import { withoutMedia } from '../src/content/media-cleanup.ts'
import postgres from 'postgres'
import { cmsMedia, cmsMediaLocations, collectionKeys, releaseContent, resolveCmsRoute, retiredCmsDestination, seedCms } from '../src/content/cms.ts'
import { cmsSchema } from '../src/content/cms-schema.ts'
import type { CmsSnapshot, MediaAsset } from '../src/content/cms.ts'

export class CmsError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

type Release = {
  id: string; state: 'published' | 'scheduled' | 'cancelled'; scheduledAt: Date | null;
  publishedAt: Date | null; createdAt: Date; actor: string; note: string
}
type Workspace = { draft: CmsSnapshot; revision: number; releaseId: string }

export function openCmsStore(connectionString: string, ca?: Buffer) {
  const url = URL.parse(connectionString)
  if (!url || !['postgres:', 'postgresql:'].includes(url.protocol) || !url.hostname) {
    throw new Error('CMS_DATABASE_URL harus berupa URL Postgres.')
  }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  const ssl = local ? undefined : ca ? { ca, rejectUnauthorized: true } : 'verify-full'
  const sql = postgres(connectionString, {
    ssl,
    prepare: false, max: 1, max_pipeline: 1, connect_timeout: 5, query_timeout: 8
  })

  async function publicVersion(previous?: { id: string; snapshot: CmsSnapshot }) {
    const [row] = await sql<{ id: string; snapshot: CmsSnapshot | null }[]>`
      select releases.id, case when releases.id::text <> ${previous?.id ?? ''} then releases.snapshot end as snapshot
      from cms_private.workspace workspace join cms_private.releases releases on releases.id = workspace.release_id
      where workspace.singleton
    `
    if (!row) return { id: 'seed', snapshot: seedCms }
    if (row.snapshot) return { id: row.id, snapshot: row.snapshot }
    if (previous?.id === row.id) return previous
    throw new Error('Versi konten aktif tidak tersedia.')
  }

  async function authorize(actor: string) {
    const [row] = await sql`select 1 from cms_private.admin_members where user_id = ${actor} and enabled`
    return Boolean(row)
  }

  async function currentDraft() {
    const [existing] = await sql<Workspace[]>`select draft, revision, release_id as "releaseId" from cms_private.workspace where singleton`
    return existing
  }

  async function draft(actor: string) {
    const existing = await currentDraft()
    if (existing) return existing
    return sql.begin(async tx => {
      await tx`select pg_advisory_xact_lock(hashtext('distrik-editorial-seed'))`
      const [current] = await tx<Workspace[]>`select draft, revision, release_id as "releaseId" from cms_private.workspace where singleton`
      if (current) return current
      const [release] = await tx<{ id: string }[]>`
        insert into cms_private.releases (snapshot, state, actor, published_at, note)
        values (${tx.json(seedCms)}, 'published', ${actor}, now(), 'Konten awal Distrik Berisik') returning id
      `
      const [initialized] = await tx<Workspace[]>`
        insert into cms_private.workspace (draft, release_id)
        values (${tx.json(seedCms)}, ${release.id}) returning draft, revision, release_id as "releaseId"
      `
      return initialized
    })
  }

  async function saveDraft(revision: number, snapshot: unknown) {
    const result = cmsSchema.safeParse(snapshot)
    if (!result.success) {
      const error = result.error.issues[0]
      throw new CmsError(422, 'Periksa isian ' + error.path.join(' › ') + ' · ' + error.message)
    }
    const [workspace] = await sql<Workspace[]>`
      update cms_private.workspace
      set draft = ${sql.json(result.data)}, revision = revision + 1, updated_at = now()
      where singleton and revision = ${revision}
      returning draft, revision, release_id as "releaseId"
    `
    if (!workspace) throw new CmsError(409, 'Draf telah berubah. Lihat versi terbaru sebelum menggabungkan perubahan.')
    return workspace
  }

  async function listReleases() {
    return sql<Release[]>`
      select id, state, actor, note, scheduled_at as "scheduledAt", published_at as "publishedAt", created_at as "createdAt"
      from cms_private.releases order by created_at desc limit 100
    `
  }

  async function publish(actor: string, input: {
    releaseId: string; revision: number; scheduledAt: Date | null; cancelSchedule: boolean; restoreId?: string; note: string
  }, updateContent?: (snapshot: CmsSnapshot) => CmsSnapshot) {
    return sql.begin(async tx => {
      const [workspace] = await tx<Workspace[]>`
        select draft, revision, release_id as "releaseId" from cms_private.workspace where singleton for update
      `
      if (!workspace || workspace.revision !== input.revision || workspace.releaseId !== input.releaseId) {
        throw new CmsError(409, 'Versi situs telah berubah. Muat ulang sebelum menerbitkan.')
      }
      const [scheduled] = await tx<{ id: string }[]>`select id from cms_private.releases where state = 'scheduled'`
      if (scheduled && !input.cancelSchedule) throw new CmsError(409, 'Batalkan jadwal sebelumnya atau konfirmasi penggantian jadwal.')

      const [currentRelease] = await tx<{ snapshot: CmsSnapshot }[]>`
        select snapshot from cms_private.releases where id = ${input.restoreId ?? workspace.releaseId} and state = 'published'
      `
      if (!currentRelease) throw new CmsError(404, 'Versi terbit tidak ditemukan.')
      if (updateContent && (input.restoreId || input.scheduledAt || input.cancelSchedule)) {
        throw new CmsError(422, 'Rilis konten terpilih harus langsung ditayangkan dengan jadwal tetap utuh.')
      }
      const snapshot = updateContent ? cmsSchema.parse(updateContent(currentRelease.snapshot))
        : input.restoreId ? currentRelease.snapshot : releaseContent(workspace.draft, currentRelease.snapshot)
      if (input.scheduledAt && input.scheduledAt.getTime() <= Date.now()) {
        throw new CmsError(422, 'Pilih jadwal di masa depan.')
      }

      const images = cmsMedia(snapshot)
      const ids = [...new Set(images.map(item => item.assetId))]
      const assets = ids.length ? await tx<{ id: string }[]>`select id from cms_private.media where id in ${tx(ids)}` : []
      if (assets.length !== ids.length) throw new CmsError(422, 'Salah satu foto tidak tersedia. Unggah kembali foto tersebut.')
      const history = await tx<{ collection: string; id: string; slug: string }[]>`
        select distinct groups.key as collection, item->>'id' as id, item->>'slug' as slug
        from cms_private.releases r
        cross join lateral jsonb_each(r.snapshot->'collections') groups
        cross join lateral jsonb_array_elements(groups.value) item
        where r.state = 'published' and not (item->>'archived')::boolean
      `
      validatePublication(snapshot, history)
      if (scheduled) await tx`update cms_private.releases set state = 'cancelled' where id = ${scheduled.id}`

      const [release] = await tx<{ id: string }[]>`
        insert into cms_private.releases (snapshot, state, actor, scheduled_at, published_at, base_release_id, note)
        values (${tx.json(snapshot)}, ${input.scheduledAt ? 'scheduled' : 'published'}, ${actor},
          ${input.scheduledAt}, ${input.scheduledAt ? null : new Date()}, ${workspace.releaseId}, ${input.note})
        returning id
      `
      if (updateContent) {
        const draft = cmsSchema.parse(updateContent(workspace.draft))
        await tx`update cms_private.workspace set release_id = ${release.id}, draft = ${tx.json(draft)}, revision = revision + 1, updated_at = now() where singleton`
      } else if (!input.scheduledAt) await tx`update cms_private.workspace set release_id = ${release.id} where singleton`
      return { id: release.id }
    })
  }

  async function cancelSchedule(id: string) {
    return sql.begin(async tx => {
      await tx`select release_id from cms_private.workspace where singleton for update`
      const result = await tx`update cms_private.releases set state = 'cancelled' where id = ${id} and state = 'scheduled'`
      if (!result.count) throw new CmsError(409, 'Jadwal sudah berubah.')
    })
  }

  async function listMedia() {
    return sql<MediaAsset[]>`
      select id, name, width, height, created_at as "createdAt" from cms_private.media order by created_at desc
    `
  }

  async function addMedia(asset: Omit<MediaAsset, 'createdAt'>) {
    await sql`insert into cms_private.media (id, name, width, height) values (${asset.id}, ${asset.name}, ${asset.width}, ${asset.height})`
  }

  async function cleanupCandidates() {
    return sql<{ id: string }[]>`
      select m.id from cms_private.media m where exists (select 1 from cms_private.releases r where jsonb_path_exists(r.snapshot, '$.** ? (@.assetId == $id)', jsonb_build_object('id', m.id::text)))
    `
  }

  async function deleteMedia(id: string, removeObjects: () => Promise<void>) {
    await sql.begin(async tx => {
      await tx`select release_id from cms_private.workspace where singleton for update`
      const [referenced] = await tx`
        select 1 from cms_private.releases where (state = 'scheduled' or id = (select release_id from cms_private.workspace where singleton))
          and jsonb_path_exists(snapshot, '$.** ? (@.assetId == $id)', jsonb_build_object('id', ${id}::text))
        limit 1
      `
      const [draftReference] = await tx`
        select 1 from cms_private.workspace where singleton
          and jsonb_path_exists(draft, '$.** ? (@.assetId == $id)', jsonb_build_object('id', ${id}::text))
      `
      if (referenced || draftReference) {
        throw new CmsError(409, 'Foto masih dipakai oleh draf, halaman publik, atau jadwal penerbitan.')
      }
      const history = await tx<{ id: string; snapshot: CmsSnapshot }[]>`select id, snapshot from cms_private.releases where jsonb_path_exists(snapshot, '$.** ? (@.assetId == $id)', jsonb_build_object('id', ${id}::text))`
      for (const release of history) {
        await tx`update cms_private.releases set snapshot = ${tx.json(cmsSchema.parse(withoutMedia(release.snapshot, id)))} where id = ${release.id}`
      }
      const deleted = await tx`delete from cms_private.media where id = ${id}`
      if (!deleted.count) throw new CmsError(404, 'Foto tidak ditemukan.')
      await removeObjects()
    })
  }

  return { publicVersion, authorize, currentDraft, draft, saveDraft, listReleases, publish, cancelSchedule, listMedia, addMedia, deleteMedia, cleanupCandidates, close: () => sql.end({ timeout: 2 }) }
}

export function validatePublication(snapshot: CmsSnapshot, history: { collection: string; id: string; slug: string }[]) {
  const missingAlt = cmsMediaLocations(snapshot).filter(({ image }) => !image.alt.trim())
  if (missingAlt.length) throw new CmsError(422, 'Isi kolom Teks alternatif pada ' + missingAlt.map(({ label }) => label).join(', ') + ', lalu klik Simpan & Tayangkan lagi.')

  const historicById = new Map(history.map(item => [item.collection + '/' + item.id, item.slug]))
  const historicBySlug = new Map(history.map(item => [item.collection + '/' + item.slug, item.id]))
  const links = [...snapshot.navigation, ...snapshot.footer, ...snapshot.contact.social].map(item => item.path)
  for (const item of snapshot.lists?.tools ?? []) {
    if (!item.title.trim() || !item.description?.trim() || !item.action?.trim() || !item.href) {
      throw new CmsError(422, 'Lengkapi judul, ringkasan, label tombol, dan tautan kartu alat.')
    }
  }
  for (const items of Object.values(snapshot.lists ?? {})) {
    for (const item of items) if (item.href) links.push(item.href)
  }
  links.push(snapshot.contact.registrationUrl, snapshot.contact.sessionRequestUrl)
  for (const group of Object.values(snapshot.copy)) {
    for (const [original, value] of Object.entries(group)) if (/^(\/[^/]|#)/.test(original)) links.push(value)
  }
  for (const key of collectionKeys) {
    const records = snapshot.collections[key]
    if (new Set(records.map(item => item.slug)).size !== records.length || new Set(records.map(item => item.id)).size !== records.length) {
      throw new CmsError(422, 'Slug dan ID harus unik di koleksi ' + key + '.')
    }
    for (const item of records) {
      if (item.archived) continue
      const oldSlug = historicById.get(key + '/' + item.id)
      const oldId = historicBySlug.get(key + '/' + item.slug)
      if ((oldSlug && oldSlug !== item.slug) || (oldId && oldId !== item.id)) {
        throw new CmsError(422, 'Alamat halaman yang sudah terbit tidak bisa diubah · ' + item.slug)
      }
      const completeCreator = key === 'creators' && item.title && item.creator?.consent && !item.creator.placeholder
      const seededPlaceholder = key === 'creators' && !item.title && item.creator?.placeholder &&
        seedCms.collections.creators.some(profile => profile.id === item.id)
      if (key === 'creators' ? !completeCreator && !seededPlaceholder : !item.title) {
        throw new CmsError(422, 'Lengkapi judul atau persetujuan publikasi · ' + item.slug)
      }
      if ((key === 'articles' || key === 'publications') && (!item.date || !item.blocks.length ||
        !snapshot.collections.authors.some(author => author.id === item.author && !author.archived))) {
        throw new CmsError(422, 'Lengkapi tanggal, penulis dan isi · ' + item.slug)
      }
      if (key === 'articles' && !snapshot.collections.rubrics.some(rubric => rubric.id === item.rubric && !rubric.archived)) {
        throw new CmsError(422, 'Pilih rubrik aktif · ' + item.slug)
      }
      if (item.related.some(id => id === item.id || !snapshot.collections.articles.some(article => article.id === id && !article.archived))) {
        throw new CmsError(422, 'Periksa artikel terkait · ' + item.slug)
      }
      links.push(item.link, ...item.sources.map(source => source.url))
      for (const block of item.blocks) if (block.type === 'link') links.push(block.href)
    }
  }
  for (const href of links) {
    if (!href.startsWith('/')) continue
    const path = new URL(href, 'https://site.invalid').pathname
    if (!resolveCmsRoute(snapshot, path) && !retiredCmsDestination(snapshot, path)) {
      throw new CmsError(422, 'Tautan internal tidak ditemukan · ' + href)
    }
  }
}
