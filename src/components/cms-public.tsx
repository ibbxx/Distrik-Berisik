import { useState } from 'react'
import { entryBases, visibleEntries } from '@/content/cms'
import type { CmsBlock, CmsEntry, Collection, MediaPlacement } from '@/content/cms'
import { photoPlacement, useCms, useCopy } from '@/content/cms-context'

export function ContentPhoto({ image, feed, priority = false }: { image: MediaPlacement; feed?: 'cover' | 'thumbnail'; priority?: boolean }) {
  const { images } = useCms()
  const copy = useCopy('Koleksi editorial')
  const [failedSrc, setFailedSrc] = useState('')
  const photo = photoPlacement(image, images)!
  return (
    <figure className='db-photo-slot db-cms-photo'>
      <div className='db-photo-media db-photo-wide' data-photo-state={failedSrc === photo.src ? 'placeholder' : undefined}>
        {failedSrc === photo.src ? <span>{copy('Foto sedang tidak tersedia')}</span> : <img src={photo.src} srcSet={photo.srcSet} sizes={feed === 'thumbnail' ? '(max-width: 640px) 32vw, 192px' : '(max-width: 767px) 100vw, 820px'}
          width={photo.width} height={photo.height} alt={photo.alt}
          loading={priority || feed === 'cover' ? 'eager' : 'lazy'}
          fetchPriority={priority || feed === 'cover' ? 'high' : undefined}
          style={{ objectPosition: image.x + '% ' + image.y + '%' }} onError={() => setFailedSrc(photo.src)} />}
      </div>
      {!feed && (photo.caption || photo.credit) && (
        <figcaption>{photo.caption}{photo.caption && photo.credit && ' · '}
          {photo.creditUrl && photo.credit ? <a href={photo.creditUrl}>{photo.credit}</a> : photo.credit}
        </figcaption>
      )}
    </figure>
  )
}

export function ContentBlocks({ blocks }: { blocks: CmsBlock[] }) {
  return (
    <div className='db-prose db-cms-body'>
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'paragraph': return <p key={index}>{block.text}</p>
          case 'heading': return <h2 key={index}>{block.text}</h2>
          case 'quote': return <blockquote key={index}>{block.text}</blockquote>
          case 'list': return <ul key={index} className='db-bullets'>{block.items.map((item, position) => <li key={position}>{item}</li>)}</ul>
          case 'link': return <p key={index}><a className='db-text-link' href={block.href}>{block.text}</a></p>
          case 'photo': return <ContentPhoto key={index} image={block.image} />
        }
      })}
    </div>
  )
}

const dateFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'UTC' })
const formatDate = (date: string) => dateFormat.format(new Date(date + 'T00:00:00Z'))

export function EditorialCollection({ collection, title, filters = false, preview = false, feed = false, rubricId }: {
  collection: Collection; title?: string; filters?: boolean; preview?: boolean; feed?: boolean; rubricId?: string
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
  const filterRubrics = rubrics.filter(category => items.some(item => item.rubric === category.id))
  const needle = query.trim().normalize('NFKC').toLocaleLowerCase('id')
  const shown = items.filter(item => (!rubric || item.rubric === rubric) &&
    (item.title + ' ' + item.description).normalize('NFKC').toLocaleLowerCase('id').includes(needle))
  const limit = preview ? 3 : filters ? 9 : shown.length || 1
  const base = entryBases[collection as keyof typeof entryBases]
  const total = Math.max(1, Math.ceil(shown.length / limit))

  return (
    <section className={feed ? 'db-section db-news-feed' : preview ? 'db-home-news-preview' : 'db-section'} aria-label={preview ? 'Artikel Newstrict' : undefined}>
      {title && <h2>{title}</h2>}
      {filters && (
        <div className='db-filters db-cms-filters'>
          {!preview && <label className='db-field'>{copy('Cari artikel')}<input type='search' value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} /></label>}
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
            const lead = filters && page === 1 && index === 0 && !needle && !rubric && !rubricId
            return (
              <article className='db-collection-entry' data-lead={lead || undefined} key={item.id}>
                {item.image && <ContentPhoto image={item.image} feed={feed ? (lead ? 'cover' : 'thumbnail') : undefined} />}
                <div className='db-collection-entry-copy'>
                  <div className='db-collection-meta'>
                    {collection === 'articles' && <p className='db-kicker'>{rubrics.find(rubric => rubric.id === item.rubric)?.title}</p>}
                    {item.date && <time dateTime={item.date}>{formatDate(item.date)}</time>}
                  </div>
                  <h3>{base || item.link ? <a className='db-text-link' href={base ? base + item.slug : item.link}>{item.title}</a> : item.title}</h3>
                  {item.description && (!feed || lead && !item.image) && <p>{item.description}</p>}
                </div>
              </article>
            )
          })}
        </div>
      ) : <p className='db-status' role='status' data-state='empty'>{copy('Belum ada artikel yang cocok.')}</p>}
      {!preview && total > 1 && <div className='db-actions db-cms-pagination'>
        <button type='button' disabled={page === 1} onClick={() => setPage(page - 1)}>{copy('Sebelumnya')}</button>
        <span role='status'>{page} / {total}</span>
        <button type='button' disabled={page === total} onClick={() => setPage(page + 1)}>{copy('Berikutnya')}</button>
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
        <nav aria-label='Breadcrumb' className='db-breadcrumb'><a href='/'>{copy('Home')}</a><span aria-hidden>/</span>
          <a href={collection === 'articles' ? '/newstrict' : '/research'}>{(collection === 'articles' ? 'Newstrict' : copy('Research'))}</a>
        </nav>
        <p className='db-label'>{rubric?.title ?? copy(collection === 'articles' ? 'Insights' : 'Publikasi riset')}</p>
        <h1>{item.title}</h1>
        <p className='db-lead'>{item.description}</p>
        {byline.length > 0 && <p className='db-cms-byline'>{byline.map((detail, index) => <span key={index}>{detail}</span>)}</p>}
        {!!item.corrections.at(-1)?.date && <p>{copy('Diperbarui')} <time dateTime={item.corrections.at(-1)!.date}>{formatDate(item.corrections.at(-1)!.date)}</time></p>}
      </header>
      {item.image && <ContentPhoto image={item.image} priority />}
      <div className='db-story-layout'>
        <ContentBlocks blocks={item.blocks} />
        <aside className='db-story-notes' aria-label={copy('Catatan editorial')}>
          {item.disclosure && <section className='db-section'><h2>{copy('Transparansi')}</h2><p>{item.disclosure}</p></section>}
          {!!item.sources.length && <section className='db-section'><h2>{copy('Sumber')}</h2><ul className='db-bullets'>{item.sources.map((source, index) => <li key={index}><a className='db-text-link' href={source.url}>{source.title}</a></li>)}</ul></section>}
          {!!item.corrections.length && <section className='db-section'><h2>{copy('Riwayat koreksi')}</h2><ul className='db-bullets'>{item.corrections.map((revision, index) => <li key={index}>{revision.date && <><time dateTime={revision.date}>{formatDate(revision.date)}</time> · </>}{revision.note}</li>)}</ul></section>}
          {!!related.length && <section className='db-section'><h2>{copy('Artikel terkait')}</h2><ul className='db-bullets'>{related.map(record => <li key={record.id}><a className='db-text-link' href={entryBases.articles + record.slug}>{record.title}</a></li>)}</ul></section>}
          {author && (author.description || author.image) && <section className='db-section'><h2>{author.title}</h2>
            {author.image && <ContentPhoto image={author.image} />}{author.description && <p>{author.description}</p>}
          </section>}
        </aside>
      </div>
    </article>
  )
}
