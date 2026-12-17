import { VisualEditing } from '@/content/visual-editing'
import { EditableCopy } from '@/components/editable-copy'
import type { VisualTarget } from '@/content/visual-target'
import { useContext, useState, type ReactNode } from 'react'
import { entryBases, visibleEntries } from '@/content/cms'
import type { CmsBlock, CmsEntry, Collection, MediaPlacement } from '@/content/cms'
import { photoPlacement, useCms, useCopy } from '@/content/cms-context'
import { CollectionControl } from './editable-list'

export function ContentPhoto({ image, feed, priority = false, editTarget, sizes }: {
  editTarget?: VisualTarget; image: MediaPlacement | null; feed?: 'cover' | 'thumbnail'; priority?: boolean; sizes?: string
}) {
  const { images } = useCms()
  const copy = useCopy('Koleksi editorial')
  const [failedSrc, setFailedSrc] = useState('')
  const editing = useContext(VisualEditing)
  const photo = photoPlacement(image, images)
  if (!photo) return editing && editTarget ? <button type="button" className="visual-empty-photo" data-edit-field={JSON.stringify(editTarget)}>Tambah foto</button> : null
  return (
    <figure data-edit-field={editTarget ? JSON.stringify(editTarget) : undefined} className='db-photo-slot db-cms-photo'>
      <div className='db-photo-media db-photo-wide' data-photo-state={failedSrc === photo.src ? 'placeholder' : undefined}>
        {failedSrc === photo.src ? <span><EditableCopy group="Koleksi editorial" initial={'Foto sedang tidak tersedia'}>{copy('Foto sedang tidak tersedia')}</EditableCopy></span> : <img src={photo.src} srcSet={photo.srcSet} sizes={sizes ?? (feed === 'thumbnail' ? '(max-width: 640px) 32vw, 192px' : '(max-width: 767px) 100vw, 820px')}
          width={photo.width} height={photo.height} alt={photo.alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding='async'
          style={{ objectPosition: (image?.x ?? 50) + '% ' + (image?.y ?? 50) + '%' }} onError={() => setFailedSrc(photo.src)} />}
      </div>
      {!feed && (photo.caption || photo.credit) && (
        <figcaption>{photo.caption}{photo.caption && photo.credit && ' · '}
          {photo.creditUrl && photo.credit ? <a href={photo.creditUrl}>{photo.credit}</a> : photo.credit}
        </figcaption>
      )}
    </figure>
  )
}

export function ContentBlocks({ blocks, owner }: { blocks: CmsBlock[]; owner?: { collection: Collection; id: string } }) {
  const control = owner && <CollectionControl collection={owner.collection} entryId={owner.id}>Kelola blok isi</CollectionControl>
  if (!blocks.length) return control ?? null
  return (
    <div className='db-prose db-cms-body'>
      {control}
      {blocks.map((block, index) => {
        const target = owner ? { kind: 'block' as const, ...owner, index } : undefined
        const edit = target ? JSON.stringify(target) : undefined
        switch (block.type) {
          case 'paragraph': return <p data-edit-field={edit} key={index}>{block.text}</p>
          case 'heading': return <h2 data-edit-field={edit} key={index}>{block.text}</h2>
          case 'quote': return <blockquote data-edit-field={edit} key={index}>{block.text}</blockquote>
          case 'list': return <ul key={index} className='db-bullets'>{block.items.map((item, position) => <li data-edit-field={target ? JSON.stringify({ ...target, item: position }) : undefined} key={position}>{item}</li>)}</ul>
          case 'link': return <p data-edit-field={edit} key={index}><a className='db-text-link' href={block.href}>{block.text}</a></p>
          case 'photo': return <ContentPhoto editTarget={target} key={index} image={block.image} />
        }
      })}
    </div>
  )
}

const dateFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'UTC' })
const formatDate = (date: string) => dateFormat.format(new Date(date + 'T00:00:00Z'))

export function EditorialCollection({ collection, title, filters = false, preview = false, feed = false, rubricId, id }: {
  collection: Collection; title?: ReactNode; filters?: boolean; preview?: boolean; feed?: boolean; rubricId?: string; id?: string
}) {
  const { snapshot } = useCms()
  const copy = useCopy('Koleksi editorial')
  const [query, setQuery] = useState('')
  const [rubric, setRubric] = useState('')
  const [page, setPage] = useState(1)
  const available = visibleEntries(snapshot, collection)
  const items = rubricId ? available.filter(item => item.rubric === rubricId) : available
  if (filters) items.sort((a, b) => b.date.localeCompare(a.date))
  if (!items.length) return null
  const rubrics = visibleEntries(snapshot, 'rubrics')
  const authors = visibleEntries(snapshot, 'authors')
  const filterRubrics = rubrics.filter(category => items.some(item => item.rubric === category.id))
  const needle = query.trim().normalize('NFKC').toLocaleLowerCase('id')
  const shown = items.filter(item => (!rubric || item.rubric === rubric) &&
    (item.title + ' ' + item.description).normalize('NFKC').toLocaleLowerCase('id').includes(needle))
  const limit = preview ? 3 : filters ? 9 : shown.length || 1
  const base = entryBases[collection as keyof typeof entryBases]
  const total = Math.max(1, Math.ceil(shown.length / limit))

  return (
    <section id={id} className={feed ? 'db-section db-news-feed' : preview ? 'db-home-news-preview' : 'db-section'} aria-label={preview ? 'Artikel Newstrict' : undefined}>
      {title && <h2>{title}</h2>}
      {filters && (
        <div className='db-filters db-cms-filters'>
          {!preview && <label className='db-field'><EditableCopy group="Koleksi editorial" initial={'Cari artikel'}>{copy('Cari artikel')}</EditableCopy><input type='search' value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} /></label>}
          {!feed && filterRubrics.length > 0 && <div className='db-rubric-filters' role='group' aria-label={copy('Rubrik')}>
            {[{ id: '', title: copy('Semua rubrik') }, ...filterRubrics].map(item =>
              <button type='button' key={item.id} aria-pressed={rubric === item.id}
                onClick={() => { setRubric(item.id); setPage(1) }}>{item.title}</button>)}
          </div>}
        </div>
      )}
      {shown.length ? (
        <div className='db-public-list db-collection-list'>
          {shown.slice((page - 1) * limit, page * limit).map((item, index) => {
            const author = authors.find(author => author.id === item.author)
            const lead = filters && page === 1 && index === 0 && !needle && !rubric && (feed || !rubricId)
            return (
              <article data-edit-collection={collection} data-edit-entry={item.id} className='db-collection-entry' data-lead={lead || undefined} key={item.id}>
                <ContentPhoto editTarget={{ kind: 'entry', collection, id: item.id, field: 'image' }} image={item.image}
                  feed={feed ? (lead ? 'cover' : 'thumbnail') : undefined} priority={feed && lead && !preview} />
                <div className='db-collection-entry-copy'>
                  <div className='db-collection-meta'>
                    {collection === 'articles' && <p className='db-kicker'>{rubrics.find(rubric => rubric.id === item.rubric)?.title}</p>}
                    {author && <span className='db-card-author'>{author.title}</span>}
                    {item.date && <time dateTime={item.date}>{formatDate(item.date)}</time>}
                  </div>
                  <h3>{base || item.link ? <a className='db-text-link' href={base ? base + item.slug : item.link} data-edit-field={JSON.stringify({ kind: 'entry', collection, id: item.id, field: 'title' })}>{item.title}</a> : <span data-edit-field={JSON.stringify({ kind: 'entry', collection, id: item.id, field: 'title' })}>{item.title}</span>}</h3>
                  {item.description && (!feed || lead) && <p data-edit-field={JSON.stringify({ kind: 'entry', collection, id: item.id, field: 'description' })}>{item.description}</p>}
                </div>
              </article>
            )
          })}
        </div>
      ) : <p className='db-status' role='status' data-state='empty'><EditableCopy group="Koleksi editorial" initial={'Belum ada artikel yang cocok.'}>{copy('Belum ada artikel yang cocok.')}</EditableCopy></p>}
      {!preview && total > 1 && <div className='db-actions db-cms-pagination'>
        <button type='button' disabled={page === 1} onClick={() => setPage(page - 1)}><EditableCopy group="Koleksi editorial" initial={'Sebelumnya'}>{copy('Sebelumnya')}</EditableCopy></button>
        <span role='status'>{page} / {total}</span>
        <button type='button' disabled={page === total} onClick={() => setPage(page + 1)}><EditableCopy group="Koleksi editorial" initial={'Berikutnya'}>{copy('Berikutnya')}</EditableCopy></button>
      </div>}
    </section>
  )
}

export function EditorialDetail({ item, collection }: { item: CmsEntry; collection: 'articles' | 'publications' }) {
  const { snapshot } = useCms()
  const copy = useCopy('Koleksi editorial')
  const rubric = visibleEntries(snapshot, 'rubrics').find(record => record.id === item.rubric)
  const author = visibleEntries(snapshot, 'authors').find(record => record.id === item.author)
  const related = visibleEntries(snapshot, 'articles').filter(record => item.related.includes(record.id))
  const readingTime = Math.ceil(item.blocks.reduce((total, block) => {
    const text = block.type === 'list' ? block.items.join(' ') : 'text' in block ? block.text : ''
    return total + (text.match(/\S+/g)?.length ?? 0)
  }, 0) / 200)
  const byline = [
    author?.title,
    item.date && <time key='date' dateTime={item.date}>{formatDate(item.date)}</time>,
    readingTime > 0 && readingTime + ' ' + copy('menit baca')
  ].filter(Boolean)
  return (
    <article className='db-story' lang={item.language}>
      <header className='db-page-header'>
        <nav aria-label='Breadcrumb' className='db-breadcrumb'><a href='/'><EditableCopy group="Koleksi editorial" initial={'Home'}>{copy('Home')}</EditableCopy></a><span aria-hidden>/</span>
          <a href={collection === 'articles' ? '/newstrict' : '/research'}>{(collection === 'articles' ? 'Newstrict' : copy('Research'))}</a>
        </nav>
        <p className='db-label'>{rubric?.title ?? copy(collection === 'articles' ? 'Insights' : 'Publikasi riset')}</p>
        <h1 data-edit-field={JSON.stringify({ kind: 'entry', collection, id: item.id, field: 'title' })}>{item.title}</h1>
        <p data-edit-field={JSON.stringify({ kind: 'entry', collection, id: item.id, field: 'description' })} className='db-lead'>{item.description}</p>
        {byline.length > 0 && <p className='db-cms-byline'>{byline.map((detail, index) => <span key={index}>{detail}</span>)}</p>}
        {!!item.corrections.at(-1)?.date && <p><EditableCopy group="Koleksi editorial" initial={'Diperbarui'}>{copy('Diperbarui')}</EditableCopy> <time dateTime={item.corrections.at(-1)!.date}>{formatDate(item.corrections.at(-1)!.date)}</time></p>}
      </header>
      <ContentPhoto editTarget={{ kind: 'entry', collection, id: item.id, field: 'image' }} image={item.image} priority />
      <div className='db-story-layout'>
        <ContentBlocks owner={{ collection, id: item.id }} blocks={item.blocks} />
        <aside className='db-story-notes' aria-label={copy('Catatan editorial')}>
          {item.disclosure && <section className='db-section'><h2><EditableCopy group="Koleksi editorial" initial={'Transparansi'}>{copy('Transparansi')}</EditableCopy></h2><p>{item.disclosure}</p></section>}
          {!!item.sources.length && <section className='db-section'><h2><EditableCopy group="Koleksi editorial" initial={'Sumber'}>{copy('Sumber')}</EditableCopy></h2><ul className='db-bullets'>{item.sources.map((source, index) => <li key={index}><a className='db-text-link' href={source.url}>{source.title}</a></li>)}</ul></section>}
          {!!item.corrections.length && <section className='db-section'><h2><EditableCopy group="Koleksi editorial" initial={'Riwayat koreksi'}>{copy('Riwayat koreksi')}</EditableCopy></h2><ul className='db-bullets'>{item.corrections.map((revision, index) => <li key={index}>{revision.date && <><time dateTime={revision.date}>{formatDate(revision.date)}</time> · </>}{revision.note}</li>)}</ul></section>}
          {!!related.length && <section className='db-section'><h2><EditableCopy group="Koleksi editorial" initial={'Artikel terkait'}>{copy('Artikel terkait')}</EditableCopy></h2><ul className='db-bullets'>{related.map(record => <li key={record.id}><a className='db-text-link' href={entryBases.articles + record.slug}>{record.title}</a></li>)}</ul></section>}
          {author && (author.description || author.image) && <section className='db-section'><h2>{author.title}</h2>
            {author.image && <ContentPhoto image={author.image} />}{author.description && <p>{author.description}</p>}
          </section>}
        </aside>
      </div>
    </article>
  )
}
