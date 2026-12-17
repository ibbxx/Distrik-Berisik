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
  const books = programs.map(program => {
    const href = entryBases.programs + program.slug
    const design = PROGRAM_BOOKS.find(book => book.href === href)
    return {
      ...(design ? mapCopy(design, heroCopy) : {
        label: heroCopy('Our Programs'), coverLines: [program.program?.short || program.title],
        topics: [], art: 'sunrise' as const, colors: { cover: 'var(--db-paper)', type: 'var(--db-ink)', spine: 'var(--db-signal)' },
        chapterTitle: program.program?.short || program.title,
      }),
      href, title: program.title, chapter: program.title, text: program.description,
      editCover: { kind: 'entry' as const, collection: 'programs' as const, id: program.id, field: 'bookCover' as const },
      coverImage: photoPlacement(program.program?.bookCover, images)
    }
  })

  return <Elias booksOnly className='db-program-books' name={{ first, last: rest.join(' ') }}
    books={books} bookCard={{ href: '/programs', open: heroCopy('Buka'), close: heroCopy('Tutup'), folio: '1' }} />
}
