import { useState } from 'react'
import type { ReactNode } from 'react'
import Elias from '@/components/ui/elias-author-hero'
import PORTRAIT_SRC from '@/assets/hero-portrait.png'
import { photoPlacement, useCms, useCmsNavigation, useCopy } from '@/content/cms-context'
import { mapCopy } from '@/content/cms-presentation'
import { visibleEntries } from '@/content/cms'
import { benefits, roles } from './content/site'
import { allianceTitle, chapter, findPath, heroDescription } from './content/blueprint'
import { NETWORK_BOOKS, PROGRAM_BOOKS, type CarouselView } from './content/home'

const isCapture = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('capture') === '1'

export default function Demo({ children }: { children?: ReactNode }) {
  const copy = useCopy('Hero Elias')
  const { snapshot, images } = useCms()
  const navigation = useCmsNavigation('/')
  const [capture] = useState(isCapture)
  const [view, setView] = useState<CarouselView>('programs')
  const [failedPortrait, setFailedPortrait] = useState('')
  const editedPortrait = photoPlacement(snapshot.photos['hero-portrait'], images)
  const portrait = editedPortrait && editedPortrait.src !== failedPortrait ? {
    ...editedPortrait, width: editedPortrait.width ?? 1261, height: editedPortrait.height ?? 1247,
    onError: () => setFailedPortrait(editedPortrait.src)
  } : { src: PORTRAIT_SRC, width: 1261, height: 1247, alt: copy('Pria mengenakan jaket hitam dan dasi merah') }
  const programs = visibleEntries(snapshot, 'programs')
  const creators = visibleEntries(snapshot, 'creators')
  const books = view === 'programs'
    ? PROGRAM_BOOKS.flatMap(book => {
      const program = programs.find(item => book.href === '/programs/' + item.slug)
      return program ? [{ ...mapCopy(book, copy), title: program.title, chapter: program.title }] : []
    })
    : NETWORK_BOOKS.filter(book => book.title === view).map(book => {
      const published = creators.find(profile => profile.creator?.role === view)
      return { ...mapCopy(book, copy), href: published ? '/creator-network/' + published.slug : '/creator-network' }
    })

  return (
    <Elias
      reducedMotion={capture ? true : undefined}
      afterHero={children}
      className='distrik-berisik'
      {...navigation}
      name={{ first: copy('Distrik'), last: copy('Berisik') }}
      intro={{
        roles: [copy(chapter)],
        headline: [copy('Where Creators'), copy('Meet Journalism.')],
        description: copy(heroDescription),
        actions: [
          { label: copy(findPath.title), href: copy(findPath.path) },
          { label: copy('Explore the Alliance'), href: copy('/alliance') }
        ]
      }}
      portrait={portrait}
      books={books}
      bookCard={{ href: '#books', open: copy('Buka'), close: copy(books.length === 1 ? 'Tutup' : 'Tutup dan lihat berikutnya'), folio: '1' }}
      motion={{ cursor: { readLabel: copy('Buka') } }}
      letter={{
        eyebrow: copy('Alliance'),
        greeting: copy(allianceTitle),
        stamp: copy('Alliance'),
        postmark: copy('Berisik'),
        seal: copy('DB'),
        sealing: copy('Individual & institutional membership'),
        messages: [
          copy('Creator, Journalist, dan Media. Tiga jalur untuk belajar dan berkembang bersama.'),
          benefits.map(item => copy(item.title)).join(' · ') + '.',
          copy('Keanggotaan individu dan institusi. Setiap aplikasi ditinjau oleh tim.')
        ],
        counter: copy('Catatan')
      }}
      socialLinksLabel={copy('Filter Indonesia News Creator Network')}
      socialLinks={roles.map(({ name }) => ({
        label: copy(name),
        href: '#books',
        active: view === name,
        onClick: () => setView(name)
      }))}
    />
  )
}
