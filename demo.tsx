import { useState } from 'react'
import type { ReactNode } from 'react'
import Elias from '@/components/ui/elias-author-hero'
import PORTRAIT_SRC from '@/image.png'
import { benefits, navigation, roles } from './content/site'
import { allianceTitle, chapter, findPath, heroDescription } from './content/blueprint'
import { NETWORK_BOOKS, PROGRAM_BOOKS, type CarouselView } from './content/home'

const isCapture = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('capture') === '1'

export default function Demo({ children }: { children?: ReactNode }) {
  const [capture] = useState(isCapture)
  const [view, setView] = useState<CarouselView>('programs')
  const books = view === 'programs'
    ? PROGRAM_BOOKS
    : NETWORK_BOOKS.filter(book => book.title === view)

  return (
    <Elias
      reducedMotion={capture ? true : undefined}
      afterHero={children}
      className='distrik-berisik'
      {...navigation('/')}
      name={{ first: 'Distrik', last: 'Berisik' }}
      intro={{
        roles: [chapter],
        headline: ['Where Creators', 'Meet Journalism.'],
        description: heroDescription,
        actions: [
          { label: findPath.title, href: findPath.path },
          { label: 'Explore the Alliance', href: '/alliance' }
        ]
      }}
      portrait={{
        src: PORTRAIT_SRC,
        width: 1261,
        height: 1247,
        alt: 'Pria mengenakan jaket hitam dan dasi merah'
      }}
      books={books}
      bookCard={{ href: '#books', open: 'Buka', close: books.length === 1 ? 'Tutup' : 'Tutup dan lihat berikutnya', folio: '1' }}
      motion={{ cursor: { readLabel: 'Buka' } }}
      letter={{
        eyebrow: 'Alliance',
        greeting: allianceTitle,
        stamp: 'Alliance',
        postmark: 'Berisik',
        seal: 'DB',
        sealing: 'Individual & institutional membership',
        messages: [
          'Creator, Journalist, dan Media. Tiga jalur untuk belajar dan berkembang bersama.',
          benefits.map(item => item.title).join(' · ') + '.',
          'Keanggotaan individu dan institusi. Setiap aplikasi ditinjau oleh tim.'
        ],
        counter: 'Catatan'
      }}
      socialLinksLabel='Filter Indonesia News Creator Network'
      socialLinks={roles.map(({ name }) => ({
        label: name,
        href: '#books',
        active: view === name,
        onClick: () => setView(name)
      }))}
    />
  )
}
