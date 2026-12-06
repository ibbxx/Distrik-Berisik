import type { EliasBook } from '@/components/ui/elias-author-hero'
import { creators, programs, roles, type Role } from './site.ts'

const creatorLink = (role: Role) => {
  const profile = creators.find(creator => creator.role === role)
  return profile ? '/creator-network/' + profile.slug : '/creator-network'
}

const programPreviews: Partial<Record<string, Omit<EliasBook, 'label' | 'title' | 'href' | 'chapter'>>> = {
  cjdp: {
    coverLines: ['CJDP', 'Talent'],
    topics: ['Pelatihan'],
    art: 'sunrise',
    colors: { cover: 'var(--db-paper)', type: 'var(--db-ink)', spine: 'var(--db-signal)' },
    chapterTitle: 'CJDP',
    text: 'Bangun keterampilan riset, verifikasi, dan penceritaan.'
  },
  'm-score': {
    coverLines: ['M-Score'],
    topics: [],
    art: 'lamp',
    colors: { cover: 'var(--db-paper)', type: 'var(--db-ink)', spine: 'var(--db-signal)' },
    chapterTitle: 'M-Score',
    text: ''
  },
  'media-exchange': {
    coverLines: ['Media', 'Ex-', 'change'],
    topics: ['Pertukaran'],
    art: 'path',
    colors: { cover: 'var(--db-paper)', type: 'var(--db-ink)', spine: 'var(--db-alert)' },
    chapterTitle: 'Media',
    text: 'Beyond Borders. Beyond Perspectives. Pertukaran pengetahuan dan kolaborasi lintas media.'
  }
}

export const PROGRAM_BOOKS = programs.flatMap((program): EliasBook[] => {
  const preview = programPreviews[program.slug]
  return preview ? [{
    ...preview,
    label: 'Our Programs',
    title: program.title,
    chapter: program.title,
    href: '/programs/' + program.slug
  }] : []
})

export type CarouselView = 'programs' | Role

export const NETWORK_BOOKS = roles.map(({ name, coverLines, description }): EliasBook => ({
  label: 'Find Your Voice',
  title: name,
  href: creatorLink(name),
  coverLines: [...coverLines],
  topics: ['INCN'],
  art: 'days',
  colors: { cover: 'var(--db-paper)', type: 'var(--db-ink)', spine: 'var(--db-signal)' },
  chapter: 'Indonesia News Creator Network',
  chapterTitle: 'Direktori',
  text: description
}))

export const homeIntro = 'Ruang belajar dan berkolaborasi bagi kreator, jurnalis, dan media.'
