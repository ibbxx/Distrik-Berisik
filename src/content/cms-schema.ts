import { z } from 'zod'
import { safeLink } from './safe-link.ts'
export { safeLink } from './safe-link.ts'
import { siteListLimit, siteLists, type SiteListKey } from './site-lists.ts'

const short = z.string().trim().max(240)
const long = z.string().trim().max(20_000)
const slug = z.string().min(1).max(100).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
const date = z.string().refine(value => value === '' ||
  (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value))

export const link = z.string().trim().max(1500).refine(safeLink, 'Gunakan tautan yang valid.')
const email = short.refine(value => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), 'Alamat email tidak valid.')
export const mediaPlacement = z.object({
  assetId: z.uuid(), alt: short, caption: short, credit: short, creditUrl: link,
  x: z.number().min(0).max(100), y: z.number().min(0).max(100),
  width: z.number().int().positive().max(8000).optional(), height: z.number().int().positive().max(8000).optional(),
  variantWidths: z.tuple([
    z.number().int().positive().max(480), z.number().int().positive().max(960), z.number().int().positive().max(1600)
  ]).optional()
})

export const block = z.discriminatedUnion('type', [
  z.object({ type: z.enum(['paragraph', 'heading', 'quote']), text: long }),
  z.object({ type: z.literal('list'), items: z.array(short).max(50) }),
  z.object({ type: z.literal('link'), text: short, href: link }),
  z.object({ type: z.literal('photo'), image: mediaPlacement })
])

export const seoSchema = z.object({ title: short, description: short, image: mediaPlacement.nullable() })
export const cmsEntry = z.object({
  id: z.string().max(110), slug, title: short, description: long, archived: z.boolean(),
  seo: seoSchema, image: mediaPlacement.nullable(), blocks: z.array(block).max(100),
  date, language: z.enum(['id', 'en']), link, author: z.string().max(110), rubric: z.string().max(110),
  related: z.array(z.string().max(110)).max(12),
  sources: z.array(z.object({ title: short, url: link })).max(30),
  disclosure: long, corrections: z.array(z.object({ date, note: long })).max(50),
  program: z.object({
    short, background: long, objectives: long, outcomes: long, participants: short, duration: short,
    activities: z.array(short).max(50), bookCover: mediaPlacement.nullable().optional(), inDevelopment: z.boolean(), proposed: z.boolean()
  }).optional(),
  creator: z.object({
    role: z.enum(['Investigator', 'Explainer', 'Commentator']), location: short, field: short,
    consent: z.boolean(), placeholder: z.boolean()
  }).optional(),
  sample: short,
  editorialState: z.enum(['draft', 'review', 'ready']).optional()
})

const menuItem = z.object({ path: link, label: short }).refine(item => Boolean(item.path && item.label))
const listText = z.string().max(8000)
const siteList = z.array(z.object({
  id: z.string().max(60).regex(/^[a-z0-9-]+$/), title: listText, description: listText.optional(),
  href: link.optional(), action: listText.optional(), role: listText.optional(), detail: listText.optional(),
  note: listText.optional(), status: listText.optional()
})).max(siteListLimit).refine(items => new Set(items.map(item => item.id)).size === items.length, 'ID item harus unik.')
export const cmsSchema = z.object({
  schemaVersion: z.literal(1),
  copy: z.record(z.string().max(150), z.record(z.string().max(1600), z.string().max(8000))),
  photos: z.record(z.string().max(100), mediaPlacement.nullable()),
  seo: z.record(z.string().max(150), seoSchema),
  navigation: z.array(menuItem).max(12), footer: z.array(menuItem).max(20),
  lists: z.partialRecord(z.enum(Object.keys(siteLists) as SiteListKey[]), siteList).optional(),
  contact: z.object({
    email, partnershipEmail: email, registrationUrl: link, sessionRequestUrl: link,
    newsletterUrl: link.refine(value => !value || /^https:\/\//i.test(value), 'Gunakan tautan newsletter HTTPS.').optional(),
    social: z.array(menuItem).max(15)
  }),
  collections: z.object({
    articles: z.array(cmsEntry).max(500), rubrics: z.array(cmsEntry).max(100),
    authors: z.array(cmsEntry).max(150), programs: z.array(cmsEntry).max(150),
    publications: z.array(cmsEntry).max(500), projects: z.array(cmsEntry).max(150),
    creators: z.array(cmsEntry).max(500), opportunities: z.array(cmsEntry).max(150),
    resources: z.array(cmsEntry).max(150)
  })
}).superRefine((snapshot, ctx) => {
  for (const [group, fields] of Object.entries(snapshot.copy)) {
    for (const [initial, value] of Object.entries(fields)) {
      if (/^(\/[^/]|#)/.test(initial) && (!value || !safeLink(value))) {
        ctx.addIssue({ code: 'custom', path: ['copy', group, initial], message: 'Tautan tidak valid.' })
      }
    }
  }
})

export type CmsSnapshot = z.infer<typeof cmsSchema>
export type CmsEntry = z.infer<typeof cmsEntry>
export type MediaPlacement = z.infer<typeof mediaPlacement>
export type MediaAsset = { id: string; name: string; width: number; height: number; createdAt: string }
export type CmsBlock = z.infer<typeof block>
