import { entryBases, visibleEntries } from '@/content/cms'
import { photoPlacement, useCms, useCopy, useCmsNavigation } from '@/content/cms-context'
import { mapCopy } from '@/content/cms-presentation'
import { PROGRAM_BOOKS } from '@/content/home'
import Elias from './ui/elias-author-hero'

export default function ProgramBooks() {
  const { snapshot, images } = useCms()
  const { brand } = useCmsNavigation('/programs')
  const heroCopy = useCopy('Hero Elias')
  const [first, ...rest] = brand.name.trim().split(/\s+/)
  const programs = visibleEntries(snapshot, 'programs')
  const books = PROGRAM_BOOKS.flatMap(book => {
    const program = programs.find(entry => book.href === entryBases.programs + entry.slug)
    return program ? [{
      ...mapCopy(book, heroCopy), title: program.title, chapter: program.title, text: program.description,
      coverImage: photoPlacement(program.program?.bookCover, images)
    }] : []
  })

  return <Elias booksOnly className='db-program-books' name={{ first, last: rest.join(' ') }}
    books={books} bookCard={{ href: '/programs', open: heroCopy('Buka'), close: heroCopy('Tutup'), folio: '1' }} />
}
