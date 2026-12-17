import { readFile } from 'node:fs/promises'
import { createCmsRuntime } from './cms-server.ts'
import { cmsSchema } from '../src/content/cms-schema.ts'
import type { MediaPlacement } from '../src/content/cms.ts'
import { replaceContentPhotos } from './temporary-cms-photo.ts'

async function main() {
  const [path, project, expectedRevision, mode] = process.argv.slice(2)
  if (!path || !project || (expectedRevision !== undefined && !/^[1-9]\d*$/.test(expectedRevision)) || (mode && mode !== '--publish')) {
    throw Error('Argumen yang diperlukan adalah path gambar, referensi proyek, dan revisi draf untuk menyimpan.')
  }
  const storage = new URL(process.env.VITE_SUPABASE_URL ?? 'https://unconfigured.invalid')
  const database = URL.parse(process.env.CMS_DATABASE_URL ?? '')
  if (storage.hostname !== project + '.supabase.co' ||
    !(database?.hostname === 'db.' + project + '.supabase.co' || database?.username.endsWith('.' + project))) {
    throw Error('Konfigurasi database dan Storage harus cocok dengan proyek tujuan.')
  }
  const source = await readFile(path)
  const ca = await readFile(new URL('./certs/supabase-prod-ca-2021.crt', import.meta.url))
  const { store, services } = createCmsRuntime(process.env, ca)
  if (!store || !services) throw Error('Konfigurasi CMS belum lengkap.')
  try {
    const workspace = await store.currentDraft()
    if (!workspace) throw Error('Draf CMS belum ada. Buka panel admin untuk menginisialisasi draf situs.')
    const placement: MediaPlacement = {
      assetId: '00000000-0000-4000-8000-000000000000',
      alt: 'Ilustrasi sementara tiga orang berdiskusi di meja kerja', caption: '', credit: '', creditUrl: '', x: 50, y: 50
    }
    if (expectedRevision === undefined) {
      const { replacements } = replaceContentPhotos(workspace.draft, placement)
      const live = await store.publicVersion()
      const scheduled = (await store.listReleases()).some(release => release.state === 'scheduled')
      console.log({ project, revision: workspace.revision, replacements, liveReplacements: replaceContentPhotos(live.snapshot, placement).replacements, scheduled, saved: false })
      return
    }
    if (workspace.revision !== Number(expectedRevision)) throw Error('Revisi draf telah berubah. Buat inventaris baru sebelum menyimpan.')
    const asset = await services.upload(source, 'Ilustrasi sementara Distrik Berisik')
    try {
      await store.addMedia(asset)
    } catch (error) {
      await services.remove(asset.id).catch(() => console.error('Berkas unggahan perlu diperiksa di Storage.'))
      throw error
    }
    try {
      const newImage = {
        ...placement, assetId: asset.id, width: asset.width, height: asset.height, variantWidths: asset.variantWidths
      }
      if (mode === '--publish') {
        const release = await store.publish('00000000-0000-0000-0000-000000000000', {
          releaseId: workspace.releaseId, revision: workspace.revision, scheduledAt: null, cancelSchedule: false,
          note: 'Pengisian gambar sementara melalui operasi CMS'
        }, snapshot => replaceContentPhotos(snapshot, newImage).draft)
        console.log({ project, release: release.id, assetId: asset.id, largestBytes: asset.largestBytes, published: true })
        return
      }
      const { draft, replacements } = replaceContentPhotos(workspace.draft, newImage)
      const saved = await store.saveDraft(workspace.revision, cmsSchema.parse(draft))
      console.log({ project, revision: saved.revision, replacements, assetId: asset.id, largestBytes: asset.largestBytes, saved: true })
    } catch (error) {
      await store.deleteMedia(asset.id, () => services.remove(asset.id)).catch(() => {
        console.error('Aset baru dipertahankan karena masih dipakai atau status simpan belum dapat dipastikan.')
      })
      throw error
    }
  } finally {
    await store.close()
  }
}

main().catch(error => {
  const code = error?.code ?? error?.status ?? error?.name ?? 'unknown'
  console.error('Pengisian draf gagal (' + code + ').')
  if (error?.constructor === Error && code === 'Error') console.error(error.message)
  process.exitCode = 1
})
