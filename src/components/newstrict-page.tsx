import { ContentPhoto, EditorialCollection } from '@/components/cms-public'
import { Section } from '@/components/public-layout'
import { visibleEntries, type CmsEntry } from '@/content/cms'
import { useCms, useCopy } from '@/content/cms-context'
import { districtPages } from '@/content/district'
import studioPhoto from '@/assets/db-studio.webp'
import EditorialPhoto from './editorial-photo'
import '@/styles/newstrict.css'

const newstrictPath = districtPages.newstrict.path
const rubricHref = (slug: string) => newstrictPath + '?rubrik=' + encodeURIComponent(slug)
const readRubric = () => new URLSearchParams(window.location.search).get('rubrik')

function rubricInitials(title: string) {
  const words = title.split(/\s+/).filter(word => /^\p{Lu}/u.test(word))
  return words.slice(0, 2).map(word => word[0]).join('') || title.slice(0, 2).toUpperCase()
}

export function NewstrictMasthead() {
  const { snapshot } = useCms()
  const rubrics = visibleEntries(snapshot, 'rubrics')
  const selection = readRubric()
  const activeRubric = rubrics.find(item => item.slug === selection)

  return (
    <header className='db-newstrict-masthead'>
      <div className='db-container db-newstrict-masthead-inner'>
        <a href={newstrictPath} className='db-newstrict-wordmark'>Newstrict<span aria-hidden='true'>.</span></a>
        <a href='/' className='db-newstrict-district-link'>Distrik Berisik</a>
      </div>
      {rubrics.length > 0 && <nav className='db-container db-newstrict-rubric-nav' aria-label='Rubrik Newstrict'>
        <a href={newstrictPath} aria-current={!activeRubric ? 'page' : undefined}>Semua rubrik</a>
        {rubrics.map(item => <a key={item.id} href={rubricHref(item.slug)}
          aria-current={activeRubric?.id === item.id ? 'page' : undefined}>{item.title}</a>)}
      </nav>}
    </header>
  )
}

function RubricExamples({ rubrics, selected }: { rubrics: CmsEntry[]; selected?: CmsEntry }) {
  const { snapshot } = useCms()
  const [lead, ...rest] = selected ? [] : rubrics
  const rows = selected ? [selected] : rest

  return (
    <section className='db-section db-news-feed db-news-empty' aria-label='Contoh topik liputan'>
      {lead && <article className='db-collection-entry db-newstrict-rubric db-newstrict-intro' data-lead>
        {lead.image ? <ContentPhoto image={lead.image} feed='cover' /> : (
          <EditorialPhoto slot='insights-editorial' priority photo={snapshot.photos['insights-editorial'] ? undefined : {
            src: studioPhoto, alt: 'Ilustrasi kreator bekerja di studio rekaman'
          }} />
        )}
        <div className='db-collection-entry-copy'>
          <p className='db-newstrict-example-label'>{lead.title} · Contoh topik</p>
          <h2><a href={rubricHref(lead.slug)}>{lead.sample || lead.title}</a></h2>
        </div>
      </article>}
      {!lead && !rows.length && <p>Belum ada artikel yang diterbitkan.</p>}
      {rows.length > 0 && <div className='db-collection-list'>
        {rows.map(item => (
          <article key={item.id} className='db-collection-entry db-newstrict-rubric'>
            {item.image ? <ContentPhoto image={item.image} feed='thumbnail' /> : (
              <div className='db-newstrict-rubric-cover' aria-hidden='true'>
                <span>{rubricInitials(item.title)}</span>
              </div>
            )}
            <div className='db-collection-entry-copy'>
              <p className='db-newstrict-example-label'>{selected ? 'Contoh topik' : item.title + ' · Contoh topik'}</p>
              <h3>{selected ? item.sample || item.title : <a href={rubricHref(item.slug)}>{item.sample || item.title}</a>}</h3>
            </div>
          </article>
        ))}
      </div>}
      {selected && <p className='db-newstrict-empty-rubric' role='status'>Belum ada artikel yang diterbitkan di rubrik ini.</p>}
    </section>
  )
}

export function NewstrictPage() {
  const copy = useCopy('Insights')
  const { snapshot } = useCms()
  const rubrics = visibleEntries(snapshot, 'rubrics')
  const selection = readRubric()
  const rubric = rubrics.find(item => item.slug === selection)
  const hasArticles = visibleEntries(snapshot, 'articles').some(item => !rubric || item.rubric === rubric.id)

  return (
    <>
      <header className='db-newstrict-header'>
        <h1>{rubric?.title ?? 'Rubrik Newstrict'}</h1>
        <p>{rubric?.description ?? districtPages.newstrict.description}</p>
      </header>
      {hasArticles
        ? <EditorialCollection collection='articles' title={copy('Artikel terbaru')} filters feed rubricId={rubric?.id} />
        : <RubricExamples rubrics={rubrics} selected={rubric} />}
      {!rubric && visibleEntries(snapshot, 'opportunities').length > 0 && <EditorialCollection collection='opportunities' title={copy('Peluang')} />}
      {!rubric && <Section title={copy('Independensi editorial')} stacked>
        <p className='db-prose'>{copy('Keputusan editorial mengikuti kepentingan publik. Informasi tentang dukungan donor dan mitra dicantumkan sesuai relevansinya.')}</p>
      </Section>}
    </>
  )
}
