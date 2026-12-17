import { collectionKeys, collections, mediaSlots, releaseContent, type CmsSnapshot } from './cms.ts'
import { heroDescription } from './blueprint.ts'
import { homeIntro } from './home.ts'
import { getSiteList, isSiteListKey, siteListFieldLabels, siteLists } from './site-lists.ts'

type Change = { section: string; label: string; before?: string; after?: string }
const changed = (left: unknown, right: unknown) => JSON.stringify(left) !== JSON.stringify(right)
const keys = (left: object, right: object) => new Set([...Object.keys(left), ...Object.keys(right)])

const entryFields: Partial<Record<keyof CmsSnapshot['collections']['articles'][number], string>> = {
  title: 'judul', description: 'ringkasan', slug: 'alamat halaman', archived: 'status arsip',
  seo: 'metadata', image: 'foto utama', blocks: 'isi', date: 'tanggal', language: 'bahasa',
  link: 'tautan', author: 'penulis', rubric: 'rubrik', related: 'artikel terkait', sources: 'sumber',
  disclosure: 'transparansi', corrections: 'koreksi', program: 'rincian program', creator: 'profil kreator',
  sample: 'contoh judul', editorialState: 'status naskah'
}

export function releaseChanges(draft: CmsSnapshot, active: CmsSnapshot): Change[] {
  const snapshot = releaseContent(draft, active)
  const changes: Change[] = []
  for (const group of keys(active.copy, snapshot.copy)) {
    const before = active.copy[group] ?? {}
    const after = snapshot.copy[group] ?? {}
    for (const initial of keys(before, after)) {
      if (!changed(before[initial], after[initial])) continue
      const fallback = group === 'Hero Elias' && initial === heroDescription ? homeIntro : initial
      changes.push({ section: group, label: initial, before: before[initial] ?? fallback, after: after[initial] ?? fallback })
    }
  }

  for (const collection of collectionKeys) {
    const section = collections[collection]
    const before = active.collections[collection]
    const after = snapshot.collections[collection]
    const previous = new Map(before.map(item => [item.id, item]))
    const current = new Set(after.map(item => item.id))
    for (const item of before) {
      if (!current.has(item.id)) changes.push({ section, label: 'Dilepas · ' + (item.title || item.slug) })
    }
    for (const item of after) {
      const name = item.title || item.slug
      const original = previous.get(item.id)
      if (!original) changes.push({ section, label: 'Ditambahkan · ' + name })
      else if (changed(original, item)) {
        const fields = (Object.keys(entryFields) as (keyof typeof entryFields)[])
          .filter(field => changed(original[field], item[field])).map(field => entryFields[field])
        changes.push({ section, label: name + ' · ' + (fields.join(', ') || 'diperbarui'),
          ...(original.title !== item.title ? { before: original.title, after: item.title } : {}) })
      }
    }
    if (changed(before.filter(item => current.has(item.id)).map(item => item.id), after.filter(item => previous.has(item.id)).map(item => item.id))) {
      changes.push({ section, label: 'Urutan diperbarui' })
    }
  }

  for (const key of keys(active.lists ?? {}, snapshot.lists ?? {})) {
    if (!isSiteListKey(key)) continue
    const before = getSiteList(active, key)
    const after = getSiteList(snapshot, key)
    const section = siteLists[key].label
    const previous = new Map(before.map(item => [item.id, item]))
    const current = new Set(after.map(item => item.id))
    for (const item of before) if (!current.has(item.id)) changes.push({ section, label: 'Dilepas · ' + item.title })
    for (const item of after) {
      const old = previous.get(item.id)
      if (!old) changes.push({ section, label: 'Ditambahkan · ' + item.title })
      else {
        const fields = siteLists[key].fields.filter(field => old[field] !== item[field])
        if (fields.length) changes.push({ section, label: 'Diperbarui · ' + item.title,
          before: fields.map(field => siteListFieldLabels[field] + ' · ' + (old[field] ?? '')).join('\n'),
          after: fields.map(field => siteListFieldLabels[field] + ' · ' + (item[field] ?? '')).join('\n') })
      }
    }
    if (changed(before.filter(item => current.has(item.id)).map(item => item.id), after.filter(item => previous.has(item.id)).map(item => item.id))) {
      changes.push({ section, label: 'Urutan diperbarui' })
    }
  }

  for (const slot of keys(active.photos, snapshot.photos)) {
    const previous = active.photos[slot]
    const photo = snapshot.photos[slot]
    if (!changed(previous, photo)) continue
    const location = (mediaSlots as Record<string, { placeholder: string }>)[slot]?.placeholder ?? slot
    const action = !photo ? (previous ? 'Foto dilepas' : 'Lokasi dikosongkan') : !previous ? 'Foto ditambahkan' :
      previous.assetId !== photo.assetId ? 'Foto diganti' : 'Keterangan atau posisi foto diubah'
    changes.push({ section: 'Foto', label: location + ' · ' + action,
      ...(previous?.alt !== photo?.alt ? { before: previous?.alt, after: photo?.alt } : {}) })
  }
  for (const path of keys(active.seo, snapshot.seo)) {
    if (changed(active.seo[path], snapshot.seo[path])) changes.push({ section: 'Metadata halaman', label: path })
  }

  for (const [key, section] of [['navigation', 'Menu utama'], ['footer', 'Footer']] as const) {
    if (changed(active[key], snapshot[key])) {
      changes.push({ section, label: 'Tautan dan urutan',
        before: active[key].map(item => item.label + ' · ' + item.path).join('\n'),
        after: snapshot[key].map(item => item.label + ' · ' + item.path).join('\n') })
    }
  }
  const contactLabels = {
    email: 'Email umum', partnershipEmail: 'Email kemitraan', registrationUrl: 'Pendaftaran Alliance',
    sessionRequestUrl: 'Permintaan Discovery Session', newsletterUrl: 'Newsletter', social: 'Media sosial'
  }
  for (const key of Object.keys(contactLabels) as (keyof typeof contactLabels)[]) {
    if (changed(active.contact[key], snapshot.contact[key])) changes.push({ section: 'Kanal resmi', label: contactLabels[key] })
  }
  return changes
}
