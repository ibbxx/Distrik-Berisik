import { EditableCopy } from '@/components/editable-copy'
import { useContext, useEffect, useRef } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { ContentBlocks, ContentPhoto, EditorialCollection } from '@/components/cms-public'
import { Section } from '@/components/public-layout'
import { visibleEntries } from '@/content/cms'
import { useCms } from '@/content/cms-context'
import { districtPages } from '@/content/district'
import { VisualEditing } from '@/content/visual-editing'
import EditorialPhoto from './editorial-photo'
import { CollectionControl } from './editable-list'
import '@/styles/newstrict.css'

const newstrictPath = districtPages.newstrict.path
const rubricHref = (slug: string) => newstrictPath + '?rubrik=' + encodeURIComponent(slug)

function useRubrics() {
  const { snapshot, search } = useCms()
  const rubrics = visibleEntries(snapshot, 'rubrics')
  const slug = new URLSearchParams(search ?? window.location.search).get('rubrik')
  return { rubrics, rubric: rubrics.find(item => item.slug === slug) }
}

export function NewstrictStories({ preview = false }: { preview?: boolean }) {
  const { snapshot } = useCms()
  return <>
    <CollectionControl collection='articles' />
    {visibleEntries(snapshot, 'articles').length > 0 && <EditorialCollection collection='articles' filters feed preview={preview} />}
  </>
}

export function NewstrictMasthead() {
  const { rubrics, rubric } = useRubrics()
  const navRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const nav = navRef.current
    const selected = nav?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!nav || !selected || nav.scrollWidth <= nav.clientWidth) return
    nav.scrollLeft += selected.getBoundingClientRect().left - nav.getBoundingClientRect().left - 12
  }, [rubric?.id])
  if (!rubrics.length) return null

  return <header className='db-newstrict-masthead'>
    <nav ref={navRef} className='db-container db-newstrict-rubric-nav' aria-label='Rubrik Newstrict'>
      <a href={newstrictPath} aria-current={!rubric ? 'page' : undefined}><EditableCopy group='Koleksi editorial' initial='Semua rubrik' /></a>
      {rubrics.map(item => <a key={item.id} href={rubricHref(item.slug)}
        aria-current={item.id === rubric?.id ? 'page' : undefined}
        data-edit-field={JSON.stringify({ kind: 'entry', collection: 'rubrics', id: item.id, field: 'title' })}>{item.title}</a>)}
    </nav>
  </header>
}

export function NewstrictPage() {
  const { snapshot } = useCms()
  const { rubrics, rubric } = useRubrics()
  const editing = useContext(VisualEditing)
  const articles = visibleEntries(snapshot, 'articles').filter(item => !rubric || item.rubric === rubric.id)
  const lead = articles.reduce<(typeof articles)[number] | undefined>((latest, item) =>
    !latest || item.date > latest.date ? item : latest, undefined)
  const action = lead ? { href: '#artikel-newstrict', label: 'Artikel terbaru' }
    : rubric?.blocks.length ? { href: '#cakupan-rubrik', label: 'Cakupan rubrik' }
    : !rubric && rubrics.length ? { href: '#rubrik-newstrict', label: 'Jelajahi rubrik' } : undefined
  const target = (field: 'title' | 'description' | 'image') => rubric
    ? { kind: 'entry' as const, collection: 'rubrics' as const, id: rubric.id, field }
    : undefined

  return <>
    <div className='db-newstrict-introduction'>
      <header className='db-newstrict-header'>
        {rubric && <a className='db-newstrict-back' href={newstrictPath}><EditableCopy group='Koleksi editorial' initial='Semua rubrik' /></a>}
        <h1 data-edit-field={rubric ? JSON.stringify(target('title')) : undefined}>
          {rubric ? rubric.title : <EditableCopy group='Insights' initial='Newstrict' />}
        </h1>
        <p data-edit-field={rubric ? JSON.stringify(target('description')) : undefined}>
          {rubric ? rubric.description : <EditableCopy group='Insights' initial={districtPages.newstrict.description} />}
        </p>
        {action && <a className='db-newstrict-jump' href={action.href}><EditableCopy group='Insights' initial={action.label} /><ArrowDown size={16} aria-hidden /></a>}
      </header>
      {(!lead?.image || editing) && (rubric ? <ContentPhoto image={rubric.image} editTarget={target('image')} sizes='(max-width: 767px) calc(100vw - 40px), 620px' />
        : <EditorialPhoto slot='insights-editorial' priority={!lead} sizes='(max-width: 767px) calc(100vw - 40px), 620px' />)}
    </div>
    <CollectionControl collection='articles' />
    <CollectionControl collection='rubrics' />
    <CollectionControl collection='authors' />
    {lead
      ? <EditorialCollection id='artikel-newstrict' collection='articles' title={<EditableCopy group='Insights' initial='Artikel terbaru' />} filters feed rubricId={rubric?.id} />
      : (rubric || !rubrics.length) && <section className='db-section db-news-empty'>
        <p className='db-newstrict-empty-rubric' role='status'>
          <EditableCopy group='Insights' initial={rubric ? 'Belum ada artikel yang diterbitkan di rubrik ini.' : 'Belum ada artikel yang diterbitkan.'} />
        </p>
        {rubric && !rubric.blocks.length && rubric.sample && <p><EditableCopy group='Insights' initial='Contoh judul' /> <cite>{rubric.sample}</cite></p>}
      </section>}
    {rubric && rubric.blocks.length > 0 && <Section id='cakupan-rubrik' title={<EditableCopy group='Insights' initial='Cakupan rubrik' />} stacked>
      <ContentBlocks owner={{ collection: 'rubrics', id: rubric.id }} blocks={rubric.blocks} />
      {rubric.sample && <p><EditableCopy group='Insights' initial='Contoh judul' /> <cite>{rubric.sample}</cite></p>}
    </Section>}
    {!rubric && rubrics.length > 0 && <Section id='rubrik-newstrict' title={<EditableCopy group='Insights' initial='Jelajahi rubrik' />} stacked>
      <ul className='db-newstrict-rubric-index'>
        {rubrics.map(item => <li key={item.id}>
          <ContentPhoto image={item.image} feed='thumbnail' sizes='(max-width: 479px) 88px, 128px'
            editTarget={{ kind: 'entry', collection: 'rubrics', id: item.id, field: 'image' }} />
          <div className='db-newstrict-rubric-copy'>
            <h3><a href={rubricHref(item.slug)}>{item.title}<ArrowUpRight size={18} aria-hidden /></a></h3>
            {item.description && <p>{item.description}</p>}
          </div>
        </li>)}
      </ul>
    </Section>}
    {!rubric && <><CollectionControl collection='opportunities' /><EditorialCollection collection='opportunities' title={<EditableCopy group='Insights' initial='Peluang' />} /></>}
    {!rubric && <Section title={<EditableCopy group='Insights' initial='Independensi editorial' />} stacked>
      <p className='db-prose'><EditableCopy group='Insights' initial='Keputusan editorial mengikuti kepentingan publik. Informasi tentang dukungan donor dan mitra dicantumkan sesuai relevansinya.' /></p>
    </Section>}
  </>
}
