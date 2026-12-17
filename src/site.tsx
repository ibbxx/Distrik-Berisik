import { EditableCopy } from '@/components/editable-copy'
import { CmsProvider, useCms, useCmsNavigation, useCopy } from '@/content/cms-context'
import { entryBases, publicContact, publicMenus, resolveCmsRoute, seedCms, visibleEntries } from '@/content/cms'
import type { CmsSnapshot } from '@/content/cms'
import { ContentBlocks, ContentPhoto, EditorialCollection, EditorialDetail } from '@/components/cms-public'
import { lazy, Suspense, useEffect, useState } from 'react'
import type { ComponentType, ReactNode } from 'react'
import { ArrowUpRightIcon, FileTextIcon, MessageSquareIcon, SearchIcon } from 'lucide-react'
import { ActionButton } from '@/components/ui/action-button'
import { supportTopics } from '@/lib/alliance-intake'
import EditorialPhoto from '@/components/editorial-photo'
import { Masthead, PublicFooter } from '@/components/public-chrome'
import { PageHeader, Section } from '@/components/public-layout'
import { NewstrictMasthead, NewstrictPage } from '@/components/newstrict-page'
import { FeaturedPrograms } from '@/components/featured-programs'
import { CollectionControl, ListControls, ListText, TextList, useSiteList } from '@/components/editable-list'
import { roadmapLists, supportLists, type SiteListKey } from '@/content/site-lists'
import { DeferredContent } from '@/components/deferred-content'
import { Input } from '@/components/ui/input'
import { districtCopyGroups, districtPages } from '@/content/district'
import { SocialIcon } from '@/components/ui/pushpin-tear-footer'
import {
  BRAND, missingPage, MISSION, normalizePath,
  overview, pageMetadata, POSITIONING, PURPOSE, roles, SOLIDARITY, VALUES
} from './content/site'
import type { Role } from './content/site'
import {
  allianceTitle, findPath, joinPath, manifestoTitle,
  pathRecommendations, programsTitle,
  researchQuestion, roadmaps, segments, sessionPath, sessions, supportRoutes,
  supportTitle, toolsOverview, toolsTitle
} from './content/blueprint'
import './styles/site.css'
import './styles/editorial.css'
import './styles/public-home.css'
import './styles/public-district.css'

type ContentItem = { title: string; description: string; path?: string; output?: string; action?: { label: string; path: string } }
type Creator = ReturnType<typeof useCreators>[number]

const roleIcons = { Investigator: SearchIcon, Explainer: FileTextIcon, Commentator: MessageSquareIcon }
const searchText = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('id')
const pathForSegment = (title: string) => findPath.path + '?segment=' + title.toLowerCase()

const publicEditions: Record<string, string> = {
  newstrict: 'editorial', research: 'editorial',
  tools: 'workshop', programs: 'workshop', 'find-your-voice': 'workshop',
  alliance: 'community', people: 'community', 'creator-network': 'community', '100-voices': 'community',
}

function useCreators() {
  const { snapshot, preview } = useCms()
  return visibleEntries(snapshot, 'creators').filter(item => !preview || item.creator?.consent).map(item => ({
    slug: item.slug, name: item.title || undefined, bio: item.description || undefined,
    role: item.creator?.role ?? 'Investigator', location: item.creator?.location || undefined,
    field: item.creator?.field || undefined, entry: item
  }))
}

function usePrograms() {
  const { snapshot } = useCms()
  return visibleEntries(snapshot, 'programs').map(item => ({
    ...item.program, activities: item.program?.activities ?? [], slug: item.slug, title: item.title,
    summary: item.description, applicationUrl: item.link || undefined, entry: item
  }))
}

function ContentGrid({ items, group, className = '' }: { items: readonly ContentItem[]; group?: string; className?: string }) {
  const text = (initial: string) => group ? <EditableCopy group={group} initial={initial} /> : initial
  return (
    <ul className={'db-grid db-copy-grid ' + className}>
      {items.map(item => (
        <li className='db-copy-card' key={item.title}>
          <h3>{item.path ? <a className='db-text-link' href={item.path}>{text(item.title)}</a> : text(item.title)}</h3>
          <p>{text(item.description)}</p>
          {item.output && <p className='db-tool-output'><strong>{text('Hasil yang Anda dapat')}</strong>{text(item.output)}</p>}
          {item.action && <a className='db-text-link db-quiz-text-button' href={item.action.path}>{text(item.action.label)}</a>}
        </li>
      ))}
    </ul>
  )
}

function EditorialListGrid({ list }: { list: SiteListKey }) {
  const rows = useSiteList(list)
  return <>
    {rows.length > 0 && <ul className='db-grid db-copy-grid'>
      {rows.map(item => <li className='db-copy-card' key={item.id}>
        <h3>{item.href ? <a className='db-text-link' href={item.href}><ListText list={list} item={item} /></a> : <ListText list={list} item={item} />}</h3>
        <p><ListText list={list} item={item} field='description' /></p>
      </li>)}
    </ul>}
    <ListControls list={list} />
  </>
}

function JoinCallout() {
  const copy = useCopy("Alliance")
  return (
    <section className='db-callout'>
      <div>
        <h2><EditableCopy group="Alliance" initial={"Join the Alliance"}>{copy("Join the Alliance")}</EditableCopy></h2>
        <p><EditableCopy group="Alliance" initial={"Pelajari proses untuk kreator, jurnalis, dan organisasi media."}>{copy("Pelajari proses untuk kreator, jurnalis, dan organisasi media.")}</EditableCopy></p>
      </div>
      <ActionButton href={joinPath} label={<EditableCopy group='Alliance' initial={"Join Us"} />} icon='up-right' />
    </section>
  )
}

function AboutPage() {
  const copy = useCopy("About")
  return (
    <>
      <PageHeader label={copy("About")} title={copy(manifestoTitle)} titleEdit={JSON.stringify({kind:'copy',group:"About",initial:manifestoTitle})} description={copy("Jurnalisme sedang berubah, begitu pula orang-orang di baliknya. Kreator, jurnalis, dan organisasi media bisa saling belajar untuk memperkuat informasi publik.")} descriptionEdit={JSON.stringify({kind:'copy',group:"About",initial:"Jurnalisme sedang berubah, begitu pula orang-orang di baliknya. Kreator, jurnalis, dan organisasi media bisa saling belajar untuk memperkuat informasi publik."})} />
      <div className='db-actions'><ActionButton href={copy("/about/manifesto")} linkCopy={['About', "/about/manifesto"]} label={<EditableCopy group='About' initial={"Baca manifesto"} />} /></div>
      <Section title={copy("A New Chapter. The Same Commitment.")} titleEdit={JSON.stringify({kind:'copy',group:"About",initial:"A New Chapter. The Same Commitment."})}>
        <div className='db-editorial-story'>
          <div className='db-prose'>
            <p><EditableCopy group="About" initial={POSITIONING}>{copy(POSITIONING)}</EditableCopy></p>
            <p><EditableCopy group="About" initial={PURPOSE}>{copy(PURPOSE)}</EditableCopy></p>
          </div>
          <EditorialPhoto slot='about-archive' />
        </div>
      </Section>
      <Section title={<EditableCopy group='About' initial='One ecosystem. Many places to grow.' />} stacked>
        <p className='db-prose'><EditableCopy group="About" initial="Distrik Berisik dibangun dari keyakinan bahwa suara yang berisi dapat menggerakkan perubahan. Kami ingin mempertemukan manusia, meningkatkan kapasitas, dan menjaga kualitas informasi.">{"Distrik Berisik dibangun dari keyakinan bahwa suara yang berisi dapat menggerakkan perubahan. Kami ingin mempertemukan manusia, meningkatkan kapasitas, dan menjaga kualitas informasi."}</EditableCopy></p>
        <p className='db-prose'><EditableCopy group="About" initial="Newsroom, Library, Lab, Academy, Plaza, Studio, Forum, Gateway, dan Town Hall menggambarkan ruang dalam ekosistem Distrik Berisik.">{"Newsroom, Library, Lab, Academy, Plaza, Studio, Forum, Gateway, dan Town Hall menggambarkan ruang dalam ekosistem Distrik Berisik."}</EditableCopy></p>
      </Section>
      <Section title={copy("Mengapa kami hadir")} titleEdit={JSON.stringify({kind:'copy',group:"About",initial:"Mengapa kami hadir"})}><EditorialListGrid list='purpose' /></Section>
      <div className='db-actions'><ActionButton href='/people' label={<EditableCopy group='About' initial='Meet our people' />} /></div>
      <JoinCallout />
    </>
  )
}

function ManifestoPage() {
  const copy = useCopy("Manifesto")
  return (
    <>
      <PageHeader label={copy("Manifesto")} title={copy(manifestoTitle)} titleEdit={JSON.stringify({kind:'copy',group:"Manifesto",initial:manifestoTitle})} description={copy(MISSION)} descriptionEdit={JSON.stringify({kind:'copy',group:"Manifesto",initial:MISSION})} parent={{ label: 'About', href: '/about' }} />
      <Section title={copy(VALUES)} titleEdit={JSON.stringify({kind:'copy',group:"Manifesto",initial:VALUES})}><EditorialListGrid list='values' /></Section>
      <Section title={<EditableCopy group='Manifesto' initial='The world is already loud. Make your voice matter.' />} stacked>
        <p className='db-prose'><EditableCopy group="Manifesto" initial="Dunia tidak kekurangan informasi. Yang kita butuhkan adalah orang-orang yang mampu membuat informasi lebih bermakna. Distrik Berisik hadir untuk menjembatani kreativitas, integritas jurnalistik, dan dampak sosial.">{"Dunia tidak kekurangan informasi. Yang kita butuhkan adalah orang-orang yang mampu membuat informasi lebih bermakna. Distrik Berisik hadir untuk menjembatani kreativitas, integritas jurnalistik, dan dampak sosial."}</EditableCopy></p>
        <p className='db-prose'><EditableCopy group="Manifesto" initial="Empowering Creators. Advancing Journalism. Building a Healthier Information Ecosystem.">{"Empowering Creators. Advancing Journalism. Building a Healthier Information Ecosystem."}</EditableCopy></p>
      </Section>
      <Section title={copy("Manifesto Distrik Berisik")} titleEdit={JSON.stringify({kind:'copy',group:"Manifesto",initial:"Manifesto Distrik Berisik"})}>
        <div className='db-prose'>
          <p><EditableCopy group="Manifesto" initial={"Semua orang berhak mendapatkan informasi yang membantu mereka memahami dunia di sekitarnya. Kami berpijak pada realitas Indonesia, memeriksa apa yang kami ketahui, dan bergerak untuk kepentingan publik."}>{copy("Semua orang berhak mendapatkan informasi yang membantu mereka memahami dunia di sekitarnya. Kami berpijak pada realitas Indonesia, memeriksa apa yang kami ketahui, dan bergerak untuk kepentingan publik.")}</EditableCopy></p>
          <p><EditableCopy group="Manifesto" initial={"Kreator independen dapat tumbuh bersama. Dengan berbagi pengetahuan, memperkuat praktik jurnalistik, dan membuka ruang kolaborasi, kami ikut membangun percakapan publik yang lebih baik."}>{copy("Kreator independen dapat tumbuh bersama. Dengan berbagi pengetahuan, memperkuat praktik jurnalistik, dan membuka ruang kolaborasi, kami ikut membangun percakapan publik yang lebih baik.")}</EditableCopy></p>
          <p><strong><EditableCopy group="Manifesto" initial={SOLIDARITY}>{copy(SOLIDARITY)}</EditableCopy></strong></p>
        </div>
      </Section>
      <JoinCallout />
    </>
  )
}

function VoicePage() {
  const copy = useCopy("Find Your Voice")
  return (
    <>
      <PageHeader label={copy("Find Your Voice")} title={copy("Temukan peranmu.")} titleEdit={JSON.stringify({kind:'copy',group:"Find Your Voice",initial:"Temukan peranmu."})} description={copy("Ketiga peran dapat saling beririsan. Seorang kreator dapat menjalankan peran yang berbeda sesuai kebutuhan karyanya.")} descriptionEdit={JSON.stringify({kind:'copy',group:"Find Your Voice",initial:"Ketiga peran dapat saling beririsan. Seorang kreator dapat menjalankan peran yang berbeda sesuai kebutuhan karyanya."})} />
      <Section title={copy("Tiga peran kreator")} titleEdit={JSON.stringify({kind:'copy',group:"Find Your Voice",initial:"Tiga peran kreator"})}>
        <div className='db-grid'>
          {roles.map(role => {
            const Icon = roleIcons[role.name]
            return (
              <article key={role.name} className='db-card'>
                <Icon aria-hidden size={28} />
                <h3><EditableCopy group="Find Your Voice" initial={role.name}>{copy(role.name)}</EditableCopy></h3>
                <p><EditableCopy group="Find Your Voice" initial={role.description}>{copy(role.description)}</EditableCopy></p>
                <p><strong><EditableCopy group="Find Your Voice" initial={"Karakteristik."}>{copy("Karakteristik.")}</EditableCopy></strong> <EditableCopy group='Find Your Voice' initial={role.characteristics} /></p>
                <p><strong><EditableCopy group="Find Your Voice" initial={"Kontribusi."}>{copy("Kontribusi.")}</EditableCopy></strong> <EditableCopy group='Find Your Voice' initial={role.contribution} /></p>
              </article>
            )
          })}
        </div>
      </Section>
      <ActionButton href={copy("/creator-network")} linkCopy={['Find Your Voice', "/creator-network"]} label={<EditableCopy group='Find Your Voice' initial={"Jelajahi jaringan"} />} icon='up-right' />
    </>
  )
}

function AlliancePage() {
  const copy = useCopy("Alliance")
  return (
    <>
      <PageHeader label={copy("Alliance")} title={copy(allianceTitle)} titleEdit={JSON.stringify({kind:'copy',group:"Alliance",initial:allianceTitle})} description={copy("Jejaring profesional bagi kreator, jurnalis, dan organisasi media yang ingin belajar, terhubung, dan berkarya bersama.")} descriptionEdit={JSON.stringify({kind:'copy',group:"Alliance",initial:"Jejaring profesional bagi kreator, jurnalis, dan organisasi media yang ingin belajar, terhubung, dan berkarya bersama."})} />
      <div className='db-alliance-steps'>
        <div><h2><EditableCopy group="Alliance" initial="Jalur keanggotaan">{"Jalur keanggotaan"}</EditableCopy></h2><div className='db-actions'>
          <ActionButton href={joinPath} label={<EditableCopy group='Alliance' initial='Informasi pendaftaran' />} />
          <ActionButton href={findPath.path} label={<EditableCopy group='Alliance' initial={findPath.title} />} />
        </div></div>
        <div><TextList list='alliance-steps' className='db-reading-list' ordered /></div>
      </div>
      <Section title={copy("Three Worlds. One Mission.")} titleEdit={JSON.stringify({kind:'copy',group:"Alliance",initial:"Three Worlds. One Mission."})}><ContentGrid group='Alliance' items={segments} /></Section>
      <EditorialPhoto slot='alliance-fieldwork' />
      <Section title={<EditableCopy group='Alliance' initial='Independent voices. Collective strength.' />} stacked>
        <p className='db-prose'><EditableCopy group="Alliance" initial="Individu yang bekerja independen tidak harus berkembang sendirian. Aliansi DB menjadi ruang berbagi pengetahuan, saling menguatkan, dan membuka kolaborasi.">{"Individu yang bekerja independen tidak harus berkembang sendirian. Aliansi DB menjadi ruang berbagi pengetahuan, saling menguatkan, dan membuka kolaborasi."}</EditableCopy></p>
        <p className='db-prose'><EditableCopy group="Alliance" initial="INCA adalah identitas aliansi kreator yang sebelumnya telah dikembangkan.">{"INCA adalah identitas aliansi kreator yang sebelumnya telah dikembangkan."}</EditableCopy></p>
        <TextList list='alliance-services' className='db-bullets' />
        <details className='db-quiz-reference'><summary><EditableCopy group="Alliance" initial="Catatan Alliance">{"Catatan Alliance"}</EditableCopy></summary>
          <p><EditableCopy group="Alliance" initial="Creator, Journalist, dan Media. Tiga jalur untuk belajar dan berkembang bersama. Setiap aplikasi ditinjau oleh tim.">{"Creator, Journalist, dan Media. Tiga jalur untuk belajar dan berkembang bersama. Setiap aplikasi ditinjau oleh tim."}</EditableCopy></p>
        </details>
      </Section>
      <Section title={<EditableCopy group='Alliance' initial='Temukan jalurmu' />}><Suspense fallback={sectionLoading}><AudienceLinks /></Suspense></Section>
      <Section title={<EditableCopy group="Alliance" initial="Enam manfaat keanggotaan">Manfaat keanggotaan</EditableCopy>}><EditorialListGrid list='alliance-benefits' /></Section>
      <Section title={copy("Keanggotaan individu dan institusi")} titleEdit={JSON.stringify({kind:'copy',group:"Alliance",initial:"Keanggotaan individu dan institusi"})}>
        <p className='db-prose'><EditableCopy group="Alliance" initial={"Kreator dan jurnalis dapat mengajukan keanggotaan individu. Organisasi media dapat mengajukan keanggotaan institusi. Tim meninjau setiap aplikasi."}>{copy("Kreator dan jurnalis dapat mengajukan keanggotaan individu. Organisasi media dapat mengajukan keanggotaan institusi. Tim meninjau setiap aplikasi.")}</EditableCopy></p>
        <div className='db-actions'>
          <ActionButton href={findPath.path} label={<EditableCopy group='Alliance' initial={findPath.title} />} />
          <a className='db-text-link' href={copy("/creator-network")}><EditableCopy group="Alliance" initial={"Jelajahi direktori kreator INCN"}>{copy("Jelajahi direktori kreator INCN")}</EditableCopy></a>
        </div>
      </Section>
      <JoinCallout />
    </>
  )
}

function AllianceSegment({ segment }: { segment: (typeof segments)[number] }) {
  const copy = useCopy("Segmen Alliance")
  const { snapshot } = useCms()
  return (
    <>
      <PageHeader label={copy(segment.title)} title={copy(segment.description)} titleEdit={JSON.stringify({kind:'copy',group:"Segmen Alliance",initial:segment.description})} description={copy(segment.audience)} descriptionEdit={JSON.stringify({kind:'copy',group:"Segmen Alliance",initial:segment.audience})} parent={{ label: 'Alliance', href: '/alliance' }} />
      <Section title={copy("Tantangan dan manfaat")} titleEdit={JSON.stringify({kind:'copy',group:"Segmen Alliance",initial:"Tantangan dan manfaat"})}>
        <ContentGrid group='Segmen Alliance' items={[
          { title: 'Tantangan', description: segment.challenge },
          { title: 'Manfaat', description: segment.benefits }
        ]} />
      </Section>
      <Section title={copy("Langkah berikutnya")} titleEdit={JSON.stringify({kind:'copy',group:"Segmen Alliance",initial:"Langkah berikutnya"})}>
        <div className='db-actions'>
          <ActionButton href={pathForSegment(segment.title)} label={<EditableCopy group='Segmen Alliance' initial={findPath.title} />} />
          <ActionButton href={resolveCmsRoute(snapshot, segment.program) ? segment.program : '/programs'} label={<EditableCopy group='Segmen Alliance' initial={"Lihat program terkait"} />} />
          {segment.tool !== sessionPath && <a className='db-text-link' href={segment.tool}><EditableCopy group="Segmen Alliance" initial={pageMetadata.find(page => page.path === segment.tool)?.title ?? 'Lihat panduan terkait'}>{copy(pageMetadata.find(page => page.path === segment.tool)?.title ?? 'Lihat panduan terkait')}</EditableCopy></a>}
          <a className='db-text-link' href={joinPath}><EditableCopy group="Segmen Alliance" initial={"Informasi keanggotaan Alliance"}>{copy("Informasi keanggotaan Alliance")}</EditableCopy></a>
          <a className='db-text-link' href={sessionPath}><EditableCopy group="Segmen Alliance" initial={"Informasi Discovery Sessions"}>{copy("Informasi Discovery Sessions")}</EditableCopy></a>
        </div>
      </Section>
    </>
  )
}

function SessionPage() {
  const copy = useCopy("Discovery Sessions")
  return (
    <>
      <PageHeader label={copy("Alliance")} title={copy("Discovery Sessions")} titleEdit={JSON.stringify({kind:'copy',group:"Discovery Sessions",initial:"Discovery Sessions"})} description={copy("Kenali sesi yang sesuai dengan tahap perkembangan atau kebutuhan organisasi Anda.")} descriptionEdit={JSON.stringify({kind:'copy',group:"Discovery Sessions",initial:"Kenali sesi yang sesuai dengan tahap perkembangan atau kebutuhan organisasi Anda."})} parent={{ label: 'Alliance', href: '/alliance' }} />
      <Suspense fallback={sectionLoading}><SessionSections /></Suspense>
    </>
  )
}

function ProgramsPage() {
  const copy = useCopy("Programs")
  const programs = usePrograms()
  return (
    <>
      <PageHeader label={copy("Programs")} title={copy(programsTitle)} titleEdit={JSON.stringify({kind:'copy',group:"Programs",initial:programsTitle})} description={copy(POSITIONING)} descriptionEdit={JSON.stringify({kind:'copy',group:"Programs",initial:POSITIONING})} />
      <Section title={<EditableCopy group='Programs' initial='Program pilihan' />}><FeaturedPrograms /></Section>
      <Section title={<EditableCopy group='Programs' initial='Buku program' />} id='books'>
        {programs.length > 0 && <DeferredContent rootMargin='0px 0px -20% 0px' fallback={<p className='db-program-books-loading' role='status'>Memuat buku program…</p>}>
          <ProgramBooks />
        </DeferredContent>}
      </Section>
      <Section title={copy("Direktori program")} titleEdit={JSON.stringify({kind:'copy',group:"Programs",initial:"Direktori program"})}>
        <div className='db-grid'>
          {programs.filter(program => program.slug !== 'fellowship').map(program => (
            <article className='db-card' key={program.slug}>
              <p className='db-kicker'>{program.short}</p>
              <h3 data-edit-field={JSON.stringify({ kind: 'entry', collection: 'programs', id: program.entry.id, field: 'title' })}>{program.title}</h3>
              <p data-edit-field={JSON.stringify({ kind: 'entry', collection: 'programs', id: program.entry.id, field: 'description' })}>{program.summary}</p>
              <ActionButton href={copy("/programs/") + program.slug} label={program.inDevelopment ? copy("Lihat status") : copy("Lihat program")} icon='up-right' />
              {!program.inDevelopment && <a className='db-text-link' href={findPath.path}><EditableCopy group="Programs" initial={"Explore your fit"}>{copy("Explore your fit")}</EditableCopy></a>}
            </article>
          ))}
        </div>
      </Section>
      {programs.some(program => program.slug === 'fellowship') && <a className='db-text-link' href={copy("/programs/fellowship")}><EditableCopy group="Programs" initial={"Distrik Berisik Fellowship"}>{copy("Distrik Berisik Fellowship")}</EditableCopy></a>}
      <EditorialPhoto slot='programs-documentation' />
    </>
  )
}

function ProgramDetail({ program }: { program: ReturnType<typeof usePrograms>[number] }) {
  const copy = useCopy("Detail Program")
  return (
    <>
      <PageHeader label={program.short || copy('Programs')} title={program.title} titleEdit={JSON.stringify({ kind: 'entry', collection: 'programs', id: program.entry.id, field: 'title' })} description={program.summary} descriptionEdit={JSON.stringify({ kind: 'entry', collection: 'programs', id: program.entry.id, field: 'description' })} parent={{ label: 'Programs', href: '/programs' }} />
      <ContentPhoto editTarget={{ kind: 'entry', collection: 'programs', id: program.entry.id, field: 'image' }} image={program.entry.image} />
      <ContentBlocks owner={{ collection: 'programs', id: program.entry.id }} blocks={program.entry.blocks} />
      <Section title={copy("Latar belakang dan tujuan")} titleEdit={JSON.stringify({kind:'copy',group:"Detail Program",initial:"Latar belakang dan tujuan"})}>
        <div className='db-prose'><p>{program.background}</p><p>{program.objectives}</p></div>
      </Section>
      {program.activities.length > 0 && <Section title={program.proposed ? 'Fokus pembelajaran' : copy("Kegiatan")}>
        <ul className='db-bullets'>{program.activities.map((activity, index) => <li key={index}>{activity}</li>)}</ul>
        <CollectionControl collection='programs' entryId={program.entry.id}>Kelola kegiatan program</CollectionControl>
      </Section>}
      {Boolean(program.outcomes || program.participants || (!program.proposed && program.duration)) &&
        <Section title={copy("Output dan partisipasi")} titleEdit={JSON.stringify({kind:'copy',group:"Detail Program",initial:"Output dan partisipasi"})}>
          <ContentGrid items={[
            { title: 'Output program', description: program.outcomes || '' },
            { title: 'Target peserta', description: program.participants || '' },
            { title: 'Durasi', description: program.proposed ? '' : program.duration || '' }
          ].filter(item => item.description)} />
        </Section>}
      <Section title={copy("Status dan informasi pendaftaran")} titleEdit={JSON.stringify({kind:'copy',group:"Detail Program",initial:"Status dan informasi pendaftaran"})}>
        <div className='db-prose'>
          <p>Hubungi tim untuk informasi dan tindak lanjut program.</p>
          <div className='db-actions'>
            <ActionButton href={'/contact?' + new URLSearchParams({ topik: program.applicationUrl ? 'Minat program' : 'program', program: program.title }) + '#kirim-pesan'}
              label={program.applicationUrl ? 'Ajukan minat program' : copy('Tanya tentang program')} />
            <a className='db-text-link' href={findPath.path}><EditableCopy group="Detail Program" initial={"Explore your fit"}>{copy("Explore your fit")}</EditableCopy></a>
            <a className='db-text-link' href={copy("/programs")}><EditableCopy group="Detail Program" initial={"Kembali ke program"}>{copy("Kembali ke program")}</EditableCopy></a>
          </div>
        </div>
      </Section>
    </>
  )
}

const toolsParent = { label: 'Tools', href: '/tools' }

function ToolsPage() {
  const copy = useCopy("Tools")
  const { snapshot } = useCms()
  const role = new URLSearchParams(useCms().search ?? window.location.search).get('role')
  const initialRole = role === 'Creator' || role === 'Journalist' || role === 'Media' ? role : ''
  return (
    <>
      <PageHeader label={copy("Tools for Better Journalism")} title={copy(toolsTitle)} titleEdit={JSON.stringify({kind:'copy',group:"Tools",initial:toolsTitle})} description={copy("Panduan untuk membuat informasi yang kredibel, bermakna, dan bertanggung jawab di platform Anda.")} descriptionEdit={JSON.stringify({kind:'copy',group:"Tools",initial:"Panduan untuk membuat informasi yang kredibel, bermakna, dan bertanggung jawab di platform Anda."})} />
      <Section title={copy("Panduan praktik")} titleEdit={JSON.stringify({kind:'copy',group:"Tools",initial:"Panduan praktik"})}><ContentGrid group='Tools' items={toolsOverview} className='db-editorial-tool-grid' /></Section>
      <Section title={<EditableCopy group='Tools' initial='Coba cepat' />} id='tools-preview' stacked><Suspense fallback={sectionLoading}><ToolPreviews initialRole={initialRole} /></Suspense></Section>
      <CollectionControl collection='resources' />
      {visibleEntries(snapshot, 'resources').length > 0 && <EditorialCollection collection='resources' title={copy('Materi panduan')} />}
      <Section title={copy("Better Information Pledge")} titleEdit={JSON.stringify({kind:'copy',group:"Tools",initial:"Better Information Pledge"})}>
        <p><EditableCopy group="Tools" initial={"Komitmen sukarela terhadap praktik informasi yang bertanggung jawab."}>{copy("Komitmen sukarela terhadap praktik informasi yang bertanggung jawab.")}</EditableCopy></p>
        <TextList list='pledge' className='db-bullets' />
      </Section>
    </>
  )
}

function FindPathPage() {
  const copy = useCopy("Find Your Path")
  return (
    <>
      <PageHeader label={copy("What’s Your Next Chapter?")} title={copy(findPath.title)} titleEdit={JSON.stringify({kind:'copy',group:"Find Your Path",initial:findPath.title})} description={copy("Jawab empat pertanyaan untuk menemukan tiga langkah yang sesuai dengan kebutuhan Anda. Hasil langsung tampil di perangkat Anda.")} descriptionEdit={JSON.stringify({kind:'copy',group:"Find Your Path",initial:"Jawab empat pertanyaan untuk menemukan tiga langkah yang sesuai dengan kebutuhan Anda. Hasil langsung tampil di perangkat Anda."})} parent={toolsParent} />
      <FindYourPath />
      <details className='db-quiz-reference'>
        <summary><EditableCopy group="Find Your Path" initial={"Cara rekomendasi bekerja"}>{copy("Cara rekomendasi bekerja")}</EditableCopy></summary>
        <Section title={copy("Pilihan rekomendasi")} titleEdit={JSON.stringify({kind:'copy',group:"Find Your Path",initial:"Pilihan rekomendasi"})}>
          <p className='db-prose'><EditableCopy group="Find Your Path" initial={"Rekomendasi mengikuti kebutuhan yang dipilih, lalu menyesuaikan tingkat pengalaman dan format. Gunakan hasil sebagai panduan refleksi untuk memilih langkah berikutnya."}>{copy("Rekomendasi mengikuti kebutuhan yang dipilih, lalu menyesuaikan tingkat pengalaman dan format. Gunakan hasil sebagai panduan refleksi untuk memilih langkah berikutnya.")}</EditableCopy></p>
          <ContentGrid group='Find Your Path' items={Object.values(pathRecommendations)} />
        </Section>
        <Section title={copy("Contoh roadmap")} titleEdit={JSON.stringify({kind:'copy',group:"Find Your Path",initial:"Contoh roadmap"})}>
          <div className='db-grid db-copy-grid'>
            {(Object.keys(roadmapLists) as (keyof typeof roadmapLists)[]).map(key => {
              const item = roadmaps[key]
              return (
              <article key={item.title} className='db-copy-card'>
                <h3><EditableCopy group='Find Your Path' initial={item.title} /></h3>
                <TextList list={roadmapLists[key]} className='db-reading-list' ordered />
              </article>
              )
            })}
          </div>
        </Section>
        <Section title={copy("Empat jenis sesi")} titleEdit={JSON.stringify({kind:'copy',group:"Find Your Path",initial:"Empat jenis sesi"})}><ContentGrid group='Find Your Path' items={sessions} /></Section>
        <ActionButton href={sessionPath} label={<EditableCopy group='Find Your Path' initial={"Lihat informasi sesi"} />} />
      </details>
    </>
  )
}

function CreatorDnaPage() {
  const copy = useCopy("Creator DNA")
  return (
    <>
      <PageHeader label={copy("Panduan refleksi")} title={copy("Creator DNA")} titleEdit={JSON.stringify({kind:'copy',group:"Creator DNA",initial:"Creator DNA"})} description={copy("Discover the storyteller within you. Three Roles. One Responsibility.")} descriptionEdit={JSON.stringify({kind:'copy',group:"Creator DNA",initial:"Discover the storyteller within you. Three Roles. One Responsibility."})} parent={toolsParent} />
      <CreatorDna />
      <details className='db-quiz-reference'>
        <summary><EditableCopy group="Creator DNA" initial={"Cara membaca hasil"}>{copy("Cara membaca hasil")}</EditableCopy></summary>
        <Section title={copy("Cara penghitungan")} titleEdit={JSON.stringify({kind:'copy',group:"Creator DNA",initial:"Cara penghitungan"})}>
          <div className='db-prose'>
            <p><EditableCopy group="Creator DNA" initial={"Setiap pilihan memberi satu poin kepada satu peran. Persentasenya adalah jumlah poin dibagi enam, dikali 100. Jika beberapa peran mendapat skor tertinggi yang sama, semua peran itu muncul di hasil."}>{copy("Setiap pilihan memberi satu poin kepada satu peran. Persentasenya adalah jumlah poin dibagi enam, dikali 100. Jika beberapa peran mendapat skor tertinggi yang sama, semua peran itu muncul di hasil.")}</EditableCopy></p>
            <p><EditableCopy group="Creator DNA" initial={"Gunakan hasil untuk refleksi atas pilihan saat ini. Seleksi anggota berjalan melalui peninjauan aplikasi."}>{copy("Gunakan hasil untuk refleksi atas pilihan saat ini. Seleksi anggota berjalan melalui peninjauan aplikasi.")}</EditableCopy></p>
          </div>
        </Section>
        <Section title={copy("Tiga kecenderungan berkarya")} titleEdit={JSON.stringify({kind:'copy',group:"Creator DNA",initial:"Tiga kecenderungan berkarya"})}>
          <ContentGrid items={roles.map(role => ({ title: copy(role.name), description: copy(role.tagline) + ' ' + copy(role.description) }))} />
          <ActionButton href={copy("/find-your-voice")} linkCopy={['Creator DNA', "/find-your-voice"]} label={<EditableCopy group='Creator DNA' initial={"Pelajari tiga peran"} />} />
        </Section>
      </details>
    </>
  )
}

function QualityPage() {
  const copy = useCopy("Quality Check")
  const criteria = useSiteList('quality')
  const description = 'Gunakan enam kriteria untuk meninjau karya secara bertanggung jawab.'
  return (
    <>
      <PageHeader label={copy("Quality Check")} title={copy("Ready to Publish?")} titleEdit={JSON.stringify({kind:'copy',group:"Quality Check",initial:"Ready to Publish?"})} description={copy(description) === description && criteria.length !== 6 ? 'Gunakan checklist editorial untuk meninjau karya secara bertanggung jawab.' : copy(description)} descriptionEdit={JSON.stringify({kind:'copy',group:'Quality Check',initial:description})} parent={toolsParent} />
      <Suspense fallback={<p className='db-section-loading db-district-loading' role='status'>Memuat Quality Check…</p>}><QualityCheck /></Suspense>
    </>
  )
}

function DietPage() {
  const copy = useCopy("Information Diet")
  return (
    <>
      <PageHeader label={copy("Information Diet")} title={copy("What’s Your Information Diet?")} titleEdit={JSON.stringify({kind:'copy',group:"Information Diet",initial:"What’s Your Information Diet?"})} description={copy("Perkirakan waktu yang Anda gunakan untuk mengonsumsi informasi berdasarkan kebiasaan harian.")} descriptionEdit={JSON.stringify({kind:'copy',group:"Information Diet",initial:"Perkirakan waktu yang Anda gunakan untuk mengonsumsi informasi berdasarkan kebiasaan harian."})} parent={toolsParent} />
      <InformationDiet />
      <Section title={copy("Input dan rumus")} titleEdit={JSON.stringify({kind:'copy',group:"Information Diet",initial:"Input dan rumus"})}>
        <div className='db-prose'>
          <ul className='db-bullets'>
            <li><EditableCopy group="Information Diet" initial={"Waktu layar harian antara 0 hingga 16 jam, dengan kenaikan 0,5 jam."}>{copy("Waktu layar harian antara 0 hingga 16 jam, dengan kenaikan 0,5 jam.")}</EditableCopy></li>
            <li><EditableCopy group="Information Diet" initial={"Porsi konsumsi informasi antara 0% hingga 100%, dengan kenaikan 5 poin persentase."}>{copy("Porsi konsumsi informasi antara 0% hingga 100%, dengan kenaikan 5 poin persentase.")}</EditableCopy></li>
          </ul>
          <p><strong><EditableCopy group="Information Diet" initial={"Jam per tahun"}>{copy("Jam per tahun")}</EditableCopy></strong><EditableCopy group="Information Diet" initial={" = jam layar per hari × porsi informasi ÷ 100 × 365."}>{copy(" = jam layar per hari × porsi informasi ÷ 100 × 365.")}</EditableCopy></p>
          <p><strong><EditableCopy group="Information Diet" initial={"Hari per tahun"}>{copy("Hari per tahun")}</EditableCopy></strong><EditableCopy group="Information Diet" initial={" = jam per tahun ÷ 24."}>{copy(" = jam per tahun ÷ 24.")}</EditableCopy></p>
          <p><EditableCopy group="Information Diet" initial={"Estimasi dibulatkan ke jam terdekat dan satu angka desimal untuk hari."}>{copy("Estimasi dibulatkan ke jam terdekat dan satu angka desimal untuk hari.")}</EditableCopy></p>
        </div>
        <ActionButton href={copy("/research/beyond-attention")} linkCopy={['Information Diet', "/research/beyond-attention"]} label={<EditableCopy group='Information Diet' initial={"Baca Beyond Attention"} />} />
      </Section>
    </>
  )
}

function ResearchPage({ detail }: { detail: boolean }) {
  const copy = useCopy("Research")
  const { snapshot } = useCms()
  return (
    <>
      <PageHeader label={detail ? copy("Beyond Attention") : copy("Research")} title={copy(researchQuestion)} titleEdit={JSON.stringify({kind:'copy',group:"Research",initial:researchQuestion})} description={copy("Kami ingin memahami dampak informasi bagi profesional, praktik jurnalistik, dan audiens.")} descriptionEdit={JSON.stringify({kind:'copy',group:"Research",initial:"Kami ingin memahami dampak informasi bagi profesional, praktik jurnalistik, dan audiens."})} parent={detail ? { label: 'Research', href: '/research' } : undefined} />
      <Section title={<EditableCopy group="Research" initial="Tiga fokus riset">Fokus riset</EditableCopy>}><EditorialListGrid list='research-areas' /></Section>
      {detail ? (
        <>
          <EditorialPhoto slot='research-fieldwork' />
          <Section title={copy("Jenis publikasi")} titleEdit={JSON.stringify({kind:'copy',group:"Research",initial:"Jenis publikasi"})}><TextList list='publication-types' className='db-bullets' /></Section>
          <CollectionControl collection='projects' />
          {visibleEntries(snapshot, 'projects').length > 0 && <Section title={<EditableCopy group='Research' initial='Proyek riset' />}><ul className='db-bullets'>{visibleEntries(snapshot, 'projects').map(item => (
            <li key={item.id}>{item.link ? <a className='db-text-link' href={item.link}>{item.title}</a> : item.title}
              {item.description && <p>{item.description}</p>}{item.image && <ContentPhoto image={item.image} />}</li>
          ))}</ul></Section>}
          <Section title={copy("Membaca riset")} titleEdit={JSON.stringify({kind:'copy',group:"Research",initial:"Membaca riset"})}>
            <p className='db-prose'><EditableCopy group="Research" initial={"Publikasi memuat pertanyaan riset, metodologi, sampel, temuan, batasan, ketersediaan data, pendanaan atau konflik kepentingan, dan cara mengutip. Insights membantu pembaca memahami temuan dalam konteks sehari-hari."}>{copy("Publikasi memuat pertanyaan riset, metodologi, sampel, temuan, batasan, ketersediaan data, pendanaan atau konflik kepentingan, dan cara mengutip. Insights membantu pembaca memahami temuan dalam konteks sehari-hari.")}</EditableCopy></p>
            <a className='db-text-link' href={copy("/insights")}><EditableCopy group="Research" initial={"Jelajahi Insights"}>{copy("Jelajahi Insights")}</EditableCopy></a>
          </Section>
        </>
      ) : <ActionButton href={copy("/research/beyond-attention")} linkCopy={['Research', "/research/beyond-attention"]} label={<EditableCopy group='Research' initial={"Jelajahi Beyond Attention"} />} />}
      <CollectionControl collection='publications' />
      {visibleEntries(snapshot, 'publications').length > 0
        ? <EditorialCollection collection='publications' title={<EditableCopy group='Research' initial='Publikasi riset' />} />
        : <Section title={<EditableCopy group='Research' initial='Publikasi riset' />}><p><EditableCopy group='Research' initial='Belum ada publikasi riset yang diterbitkan.' /></p></Section>}
      <Section title={copy("Information Diet")} titleEdit={JSON.stringify({kind:'copy',group:"Research",initial:"Information Diet"})}>
        <p className='db-prose'><EditableCopy group="Research" initial={"Mulai dengan memperkirakan berapa banyak waktu yang Anda habiskan untuk mengonsumsi informasi."}>{copy("Mulai dengan memperkirakan berapa banyak waktu yang Anda habiskan untuk mengonsumsi informasi.")}</EditableCopy></p>
        <ActionButton href={copy("/tools/information-diet")} linkCopy={['Research', "/tools/information-diet"]} label={<EditableCopy group='Research' initial={"Coba Information Diet"} />} />
      </Section>
    </>
  )
}

function SupportPage({ item }: { item?: (typeof supportRoutes)[number] }) {
  const copy = useCopy("Support Us")
  if (item) {
    return (
      <>
        <PageHeader label={copy("Support Us")} title={copy(item.title)} titleEdit={JSON.stringify({kind:'copy',group:"Support Us",initial:item.title})} description={copy(item.description)} descriptionEdit={JSON.stringify({kind:'copy',group:"Support Us",initial:item.description})} parent={{ label: 'Support Us', href: '/support' }} />
        <Section title={copy("Informasi yang dapat disiapkan")} titleEdit={JSON.stringify({kind:'copy',group:"Support Us",initial:"Informasi yang dapat disiapkan"})}>
          <TextList list={supportLists[item.path]} className='db-bullets' />
        </Section>
        <Section title={copy("Langkah berikutnya")} titleEdit={JSON.stringify({kind:'copy',group:"Support Us",initial:"Langkah berikutnya"})}>
          <p className='db-prose'><EditableCopy group='Support Us' initial={item.path === '/support/funding' ? 'Hubungi tim untuk membahas bentuk dukungan.' : item.status} /></p>
          <AllianceIntake kind='support' topic={supportTopics[supportRoutes.indexOf(item)]} />
        </Section>
      </>
    )
  }

  return (
    <>
      <PageHeader label={copy("Support Us")} title={copy(supportTitle)} titleEdit={JSON.stringify({kind:'copy',group:"Support Us",initial:supportTitle})} description={copy("Dukung ekosistem informasi melalui dana, teknologi, keahlian, atau akses institusional.")} descriptionEdit={JSON.stringify({kind:'copy',group:"Support Us",initial:"Dukung ekosistem informasi melalui dana, teknologi, keahlian, atau akses institusional."})} />
      <Section title={copy("Tiga jalur dukungan")} titleEdit={JSON.stringify({kind:'copy',group:"Support Us",initial:"Tiga jalur dukungan"})}><ContentGrid group='Support Us' items={supportRoutes} /></Section>
      <Section title={copy("Independensi editorial")} titleEdit={JSON.stringify({kind:'copy',group:"Support Us",initial:"Independensi editorial"})}>
        <p className='db-prose'><EditableCopy group="Support Us" initial={"Dukungan memperkuat kerja Distrik Berisik. Keputusan editorial tetap berada pada tim editorial."}>{copy("Dukungan memperkuat kerja Distrik Berisik. Keputusan editorial tetap berada pada tim editorial.")}</EditableCopy></p>
      </Section>
    </>
  )
}

function CreatorDirectoryEntry({ creator }: { creator: Creator }) {
  const copy = useCopy('Direktori Kreator')
  const title = creator.name ?? copy('Profil ') + copy(creator.role)
  return (
    <article className='db-creator-entry'>
      <ContentPhoto image={creator.entry.image} sizes='80px' editTarget={{ kind: 'entry', collection: 'creators', id: creator.entry.id, field: 'image' }} />
      <div>
        <h3><a className='db-text-link' href={'/creator-network/' + creator.slug} data-edit-field={JSON.stringify({ kind: 'entry', collection: 'creators', id: creator.entry.id, field: 'title' })}>{title}</a></h3>
        <p>{[copy(creator.role), creator.location, creator.field].filter(Boolean).join(' · ')}</p>
      </div>
    </article>
  )
}

function NetworkPage() {
  const copy = useCopy("Direktori Kreator")
  const creators = useCreators()
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<Role | 'All'>('All')
  const keyword = searchText(query.trim())
  const shown = creators.filter(creator =>
    (role === 'All' || creator.role === role)
    && searchText([creator.name, creator.role, creator.location, creator.field].join(' ')).includes(keyword)
  )

  return (
    <>
      <PageHeader label={copy("Indonesia News Creator Network")} title={copy(SOLIDARITY)} titleEdit={JSON.stringify({kind:'copy',group:"Direktori Kreator",initial:SOLIDARITY})} description={copy('Jejaring kreator informasi dari berbagai bidang dan wilayah di Indonesia.')} descriptionEdit={JSON.stringify({ kind: 'copy', group: 'Direktori Kreator', initial: 'Jejaring kreator informasi dari berbagai bidang dan wilayah di Indonesia.' })} />
      <CollectionControl collection='creators' />
      {creators.length === 0 && <Section title={<EditableCopy group='Direktori Kreator' initial='Direktori kreator' />}>
        <p className='db-status' role='status'><EditableCopy group='Direktori Kreator' initial='Belum ada profil kreator yang diterbitkan.' /></p>
        <ActionButton href='/alliance' label={<EditableCopy group='Direktori Kreator' initial='Kenali Alliance' />} />
      </Section>}
      {creators.length > 0 && <Section title={copy("Direktori kreator")} titleEdit={JSON.stringify({kind:'copy',group:"Direktori Kreator",initial:"Direktori kreator"})}>
        <div className='db-filters'>
          <label className='db-field'><EditableCopy group="Direktori Kreator" initial={"Cari kreator"}>{copy("Cari kreator")}</EditableCopy><Input type='search' placeholder={copy("Nama, wilayah, atau bidang")} value={query} onChange={event => setQuery(event.target.value)} />
          </label>
          <div className='db-filter-options' role='group' aria-label={copy("Kategori kreator")}>
            {(['All', ...roles.map(item => item.name)] as const).map(category => (
              <button key={category} type='button' aria-pressed={role === category} onClick={() => setRole(category)}>
                {category === 'All' ? copy("Semua") : copy(category)}
              </button>
            ))}
          </div>
        </div>
        <p className='db-status' role='status' data-state={shown.length ? undefined : 'empty'}>{shown.length ? shown.length + copy(' profil ditampilkan.') : copy("Belum ada profil yang cocok.")}</p>
        {shown.length > 0 && (
          <div className='db-grid'>
            {shown.map(creator => <CreatorDirectoryEntry key={creator.slug} creator={creator} />)}
          </div>
        )}
      </Section>}
    </>
  )
}

function CreatorProfile({ creator }: { creator: Creator }) {
  const copy = useCopy("Profil Kreator")
  const title = creator.name ?? copy('Profil ') + copy(creator.role)
  return (
    <>
      <PageHeader label={copy(creator.role)} title={title} titleEdit={JSON.stringify({ kind: 'entry', collection: 'creators', id: creator.entry.id, field: 'title' })} description={creator.bio ?? ''} descriptionEdit={JSON.stringify({ kind: 'entry', collection: 'creators', id: creator.entry.id, field: 'description' })} parent={{ label: 'Indonesia News Creator Network', href: '/creator-network' }} />
      <ContentBlocks owner={{ collection: 'creators', id: creator.entry.id }} blocks={creator.entry.blocks} />
      <Section title={copy("Tentang profil")} titleEdit={JSON.stringify({kind:'copy',group:"Profil Kreator",initial:"Tentang profil"})}>
        <div className='db-profile'>
          <ContentPhoto image={creator.entry.image} editTarget={{ kind: 'entry', collection: 'creators', id: creator.entry.id, field: 'image' }} />
          <dl>
            <div><dt><EditableCopy group="Profil Kreator" initial={"Nama"}>{copy("Nama")}</EditableCopy></dt><dd>{creator.name}</dd></div>
            <div><dt><EditableCopy group="Profil Kreator" initial={"Kategori"}>{copy("Kategori")}</EditableCopy></dt><dd><EditableCopy group="Profil Kreator" initial={creator.role}>{copy(creator.role)}</EditableCopy></dd></div>
            {creator.location && <div><dt><EditableCopy group="Profil Kreator" initial={"Lokasi"}>{copy("Lokasi")}</EditableCopy></dt><dd>{creator.location}</dd></div>}
            {creator.field && <div><dt><EditableCopy group="Profil Kreator" initial={"Bidang"}>{copy("Bidang")}</EditableCopy></dt><dd>{creator.field}</dd></div>}
          </dl>
        </div>
      </Section>
      <ActionButton href={copy("/creator-network")} linkCopy={['Profil Kreator', "/creator-network"]} label={<EditableCopy group='Profil Kreator' initial={"Kembali ke direktori"} />} />
    </>
  )
}

function JoinPage() {
  const copy = useCopy("Join Us")
  return (
    <>
      <PageHeader label={copy("Join Us")} title={copy("Join the Alliance")} titleEdit={JSON.stringify({kind:'copy',group:"Join Us",initial:"Join the Alliance"})} description={copy('Kenali keanggotaan individu dan institusi di Alliance.')} descriptionEdit={JSON.stringify({ kind: 'copy', group: 'Join Us', initial: 'Kenali keanggotaan individu dan institusi di Alliance.' })} parent={{ label: 'Alliance', href: '/alliance' }} />
      <Section title={<EditableCopy group='Join Us' initial='Keanggotaan Alliance' />}>
        <p className='db-prose'><EditableCopy group="Join Us" initial="Alliance mempertemukan kreator, jurnalis, dan organisasi media untuk berbagi pengetahuan dan membangun kolaborasi.">{"Alliance mempertemukan kreator, jurnalis, dan organisasi media untuk berbagi pengetahuan dan membangun kolaborasi."}</EditableCopy></p>
        <div className='db-actions'>
          <a className='db-text-link' href='/alliance'><EditableCopy group="Join Us" initial="Baca manfaat keanggotaan">{"Baca manfaat keanggotaan"}</EditableCopy></a>
        </div>
        <AllianceIntake kind='application' />
      </Section>
    </>
  )
}

function ContactPage() {
  const copy = useCopy("Contact")
  const { snapshot } = useCms()
  const contact = publicContact(snapshot.contact)
  return (
    <>
      <PageHeader label={copy("Contact")} title={copy("Mari terhubung.")} titleEdit={JSON.stringify({kind:'copy',group:"Contact",initial:"Mari terhubung."})} description={copy("Hubungi Distrik Berisik untuk pertanyaan umum, kemitraan, atau peluang kolaborasi.")} descriptionEdit={JSON.stringify({kind:'copy',group:"Contact",initial:"Hubungi Distrik Berisik untuk pertanyaan umum, kemitraan, atau peluang kolaborasi."})} />
      <Section id='kirim-pesan' title={<EditableCopy group='Contact' initial='Kirim pesan' />} stacked>
        <AllianceIntake kind='contact' />
      </Section>
      <Section title={copy("Media sosial")} titleEdit={JSON.stringify({kind:'copy',group:"Contact",initial:"Media sosial"})}>
        {contact.social.length ? (
          <ul className='flex list-none flex-wrap gap-2'>
            {contact.social.map(({ path, label }) => (
              <li key={path}>
                <a href={path} aria-label={label} title={label}
                  className='inline-flex size-11 items-center justify-center rounded-md border border-border text-primary hover:bg-accent'>
                  <SocialIcon href={path} size={24} />
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </Section>
    </>
  )
}

const AllianceIntake = lazy(() => import('@/components/alliance-intake'))
const PublicHome = lazy(() => import('./demo'))
const FindYourPath = lazy(() => import('@/components/find-your-path'))
const CreatorDna = lazy(() => import('@/components/creator-dna'))
const QualityCheck = lazy(() => import('@/components/quality-check'))
const InformationDiet = lazy(() => import('@/components/information-diet'))
const districtContent: Record<string, ComponentType> = {
  '/ecosystem': lazy(() => import('@/components/district-sections').then(module => ({ default: module.EcosystemContent }))),
  '/legacy': lazy(() => import('@/components/legacy-journey').then(module => ({ default: module.LegacyContent }))),
  '/people': lazy(() => import('@/components/district-people').then(module => ({ default: module.PeopleContent }))),
  '/100-voices': lazy(() => import('@/components/district-people').then(module => ({ default: module.VoicesContent })))
}

function Interior({ path }: { path: string }) {
  const copy = useCopy("Umum")
  const { snapshot } = useCms()
  const programs = usePrograms()
  const creators = useCreators()
  const districtCopy = useCopy(districtCopyGroups[path] ?? 'Umum')
  const districtPage = Object.values(districtPages).find(page => page.path === path)
  switch (path) {
    case '/ecosystem':
    case '/legacy':
    case '/people':
    case '/100-voices': {
      const Content = districtContent[path]
      return districtPage && <>
        <PageHeader label={districtCopy(districtPage.title)} title={districtCopy(districtPage.title)} titleEdit={JSON.stringify({ kind: 'copy', group: districtCopyGroups[path], initial: districtPage.title })} description={districtCopy(districtPage.description)} descriptionEdit={JSON.stringify({ kind: 'copy', group: districtCopyGroups[path], initial: districtPage.description })} />
        <div className='db-section'>
          <Suspense fallback={<p className='db-section-loading db-district-loading' role='status'>Memuat bagian ini…</p>}><Content /></Suspense>
        </div>
      </>
    }
    case '/about': return <AboutPage />
    case '/about/manifesto': return <ManifestoPage />
    case '/find-your-voice': return <VoicePage />
    case '/alliance': return <AlliancePage />
    case joinPath: return <JoinPage />
    case sessionPath: return <SessionPage />
    case '/programs': return <ProgramsPage />
    case '/tools': return <ToolsPage />
    case findPath.path: return <FindPathPage />
    case '/tools/creator-dna': return <CreatorDnaPage />
    case '/tools/quality-check': return <QualityPage />
    case '/tools/information-diet': return <DietPage />
    case '/research': return <ResearchPage detail={false} />
    case '/research/beyond-attention': return <ResearchPage detail />
    case '/newstrict': return <NewstrictPage />
    case '/support': return <SupportPage />
    case '/creator-network': return <NetworkPage />
    case '/contact': return <ContactPage />
    default: {
      for (const collection of ['articles', 'publications'] as const) {
        const item = visibleEntries(snapshot, collection).find(item => entryBases[collection] + item.slug === path)
        if (item) return <EditorialDetail item={item} collection={collection} />
      }
      const segment = segments.find(item => path === item.path)
      if (segment) return <AllianceSegment segment={segment} />
      const supportRoute = supportRoutes.find(item => path === item.path)
      if (supportRoute) return <SupportPage item={supportRoute} />
      const program = programs.find(item => path === '/programs/' + item.slug)
      if (program) return <ProgramDetail program={program} />
      const creator = creators.find(item => path === '/creator-network/' + item.slug)
      if (creator) return <CreatorProfile creator={creator} />
      return (
        <>
          <PageHeader label={copy("404")} title={copy(missingPage.title)} titleEdit={JSON.stringify({kind:'copy',group:"Umum",initial:missingPage.title})} description={copy(missingPage.description)} descriptionEdit={JSON.stringify({kind:'copy',group:"Umum",initial:missingPage.description})} />
          <a href='/' className='db-text-link'><EditableCopy group="Umum" initial={"Kembali ke Home "}>{copy("Kembali ke Home ")}</EditableCopy><ArrowUpRightIcon size={16} aria-hidden /></a>
          <Section title={copy("Jelajahi situs")} titleEdit={JSON.stringify({kind:'copy',group:"Umum",initial:"Jelajahi situs"})}><ContentGrid group='Umum' items={overview} /></Section>
        </>
      )
    }
  }
}

const SessionSections = lazy(() => import('./components/district-sections').then(module => ({ default: module.SessionSections })))
const ProgramBooks = lazy(() => import('./components/program-books'))
const ToolPreviews = lazy(() => import('./components/district-sections').then(module => ({ default: module.ToolPreviews })))
const AudienceLinks = lazy(() => import('./components/district-sections').then(module => ({ default: module.AudienceLinks })))
const sectionLoading = <p className='db-section-loading' role='status'>Memuat bagian ini…</p>

function SiteView({ path }: { path: string }) {
  const { snapshot, preview } = useCms()
  const navigation = useCmsNavigation(path)
  const brand = useCopy('Navigasi')(BRAND)
  const metadata = resolveCmsRoute(snapshot, path)

  useEffect(() => {
    if (preview) return
    document.title = metadata?.seo.title || (path === '/' ? brand : (metadata?.title ?? missingPage.title) + ' — ' + brand)
    document.querySelector('meta[name="description"]')?.setAttribute('content', metadata?.seo.description || metadata?.description || missingPage.description)
  }, [brand, metadata, path, preview])

  useEffect(() => {
    if (preview || !window.location.hash) return
    const fragment = window.location.hash.slice(1)
    const scroll = () => {
      const section = document.getElementById(fragment)
      if (!section) return false
      section.scrollIntoView()
      return true
    }
    if (scroll()) return
    const observer = new MutationObserver(() => { if (scroll()) observer.disconnect() })
    observer.observe(document.body, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [path, preview])

  const menus = publicMenus(snapshot)
  const section = path.split('/')[1]
  const newstrictIndex = path === '/newstrict'
  return (
    <div className='db-site' data-edition={newstrictIndex ? 'newstrict-index' : publicEditions[section] ?? 'district'}>
      <a className='db-skip-link' href='#home'>Langsung ke isi</a>
      {path !== '/' && <Masthead brand={brand} links={menus.navigation} current={path}
        cta={{ path: navigation.navCta.href, label: navigation.navCta.label === 'Join Us' ? 'Kenali Alliance' : navigation.navCta.label }} />}
      {newstrictIndex && <NewstrictMasthead />}
      <main id='home' tabIndex={-1} className={path === '/' ? 'db-directory-main' : 'db-container db-main db-editorial' + (newstrictIndex ? ' db-newstrict-page' : '')}>
        <Suspense fallback={sectionLoading}>
          {path === '/' ? <PublicHome brand={brand} navigation={menus.navigation} footer={menus.footer} /> : <Interior path={path} />}
        </Suspense>
      </main>
      {path !== '/' && <PublicFooter brand={brand} links={menus.footer} current={path} />}
    </div>
  )
}

export default function Site({ snapshot = seedCms, pathname = window.location.pathname, preview = false, search, images }: {
  snapshot?: CmsSnapshot; pathname?: string; preview?: boolean; search?: string; images?: Record<string, string>
}) {
  return <CmsProvider snapshot={snapshot} preview={preview} search={search} images={images}>
    <SiteView path={normalizePath(pathname)} />
  </CmsProvider>
}
