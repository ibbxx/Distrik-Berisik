import { CmsProvider, photoPlacement, useCms, useCmsNavigation, useCopy } from '@/content/cms-context'
import { entryBases, publicContact, publicMenus, resolveCmsRoute, seedCms, visibleEntries } from '@/content/cms'
import type { CmsSnapshot } from '@/content/cms'
import { mapCopy } from '@/content/cms-presentation'
import { ContentBlocks, ContentPhoto, EditorialCollection, EditorialDetail } from '@/components/cms-public'
import { lazy, Suspense, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowUpRightIcon, FileTextIcon, MessageSquareIcon, SearchIcon } from 'lucide-react'
import { ActionButton } from '@/components/ui/action-button'
import FindYourPath from '@/components/find-your-path'
import CreatorDna from '@/components/creator-dna'
import QualityCheck from '@/components/quality-check'
import InformationDiet from '@/components/information-diet'
import AllianceIntake from '@/components/alliance-intake'
import { supportTopics } from '@/lib/alliance-intake'
import EditorialPhoto from '@/components/editorial-photo'
import { Masthead, PublicFooter } from '@/components/public-chrome'
import { Input } from '@/components/ui/input'
import { districtCopyGroups, districtPages } from '@/content/district'
import PublicHome from './demo'
import { SocialIcon } from '@/components/ui/pushpin-tear-footer'
import {
  benefits, BRAND, missingPage, MISSION, normalizePath,
  overview, pageMetadata, POSITIONING, purpose, PURPOSE, roles, SOLIDARITY, VALUES, values
} from './content/site'
import type { Role } from './content/site'
import {
  allianceTitle, findPath, joinPath, manifestoTitle,
  pathRecommendations, programsTitle, publicationTypes,
  researchAreas, researchQuestion, roadmaps, segments, sessionPath, sessions, supportRoutes,
  supportTitle, toolsOverview, toolsTitle
} from './content/blueprint'
import './styles/site.css'
import './styles/editorial.css'
import './styles/public-home.css'
import './styles/public-district.css'

type ContentItem = { title: string; description: string; path?: string; action?: { label: string; path: string } }
type Crumb = { label: string; href: string }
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
  const { snapshot, images, preview } = useCms()
  return visibleEntries(snapshot, 'creators').filter(item => !preview || item.creator?.consent).map(item => ({
    slug: item.slug, name: item.title || undefined, bio: item.description || undefined,
    role: item.creator?.role ?? 'Investigator', location: item.creator?.location || undefined,
    field: item.creator?.field || undefined, photo: photoPlacement(item.image, images), entry: item
  }))
}

function usePrograms() {
  const { snapshot } = useCms()
  return visibleEntries(snapshot, 'programs').map(item => ({
    ...item.program, activities: item.program?.activities ?? [], slug: item.slug, title: item.title,
    summary: item.description, applicationUrl: item.link || undefined, entry: item
  }))
}

function PageHeader({ label, title, description, parent }: {
  label: string; title: string; description: string; parent?: Crumb
}) {
  const copy = useCopy("Umum")
  return (
    <header className='db-page-header'>
      {parent && (
        <nav aria-label={copy("Breadcrumb")} className='db-breadcrumb'>
          <a href='/'>{copy("Home")}</a>
          <span aria-hidden>/</span>
          <a href={parent.href}>{parent.label}</a>
          <span aria-hidden>/</span>
          <span aria-current='page'>{title}</span>
        </nav>
      )}
      <div className='db-page-title'>
        {label !== title && <p className='db-label'>{label}</p>}
        <h1>{title}</h1>
      </div>
      <p className='db-lead'>{description}</p>
    </header>
  )
}

function Section({ title, children, id, stacked = false }: {
  title: string; children: ReactNode; id?: string; stacked?: boolean
}) {
  return (
    <section className={stacked ? 'db-section' : 'db-section db-section-rail'} id={id}>
      <h2>{title}</h2>
      <div className='db-section-body'>{children}</div>
    </section>
  )
}

function ContentGrid({ items, className = '' }: { items: readonly ContentItem[]; className?: string }) {
  return (
    <ul className={'db-grid db-copy-grid ' + className}>
      {items.map(item => (
        <li className='db-copy-card' key={item.title}>
          <h3>{item.path ? <a className='db-text-link' href={item.path}>{item.title}</a> : item.title}</h3>
          <p>{item.description}</p>
          {item.action && <a className='db-text-link db-quiz-text-button' href={item.action.path}>{item.action.label}</a>}
        </li>
      ))}
    </ul>
  )
}

function JoinCallout() {
  const copy = useCopy("Alliance")
  return (
    <section className='db-callout'>
      <div>
        <h2>{copy("Join the Alliance")}</h2>
        <p>{copy("Pelajari proses untuk kreator, jurnalis, dan organisasi media.")}</p>
      </div>
      <ActionButton href={joinPath} label={copy("Join Us")} icon='up-right' />
    </section>
  )
}

function AboutPage() {
  const copy = useCopy("About")
  return (
    <>
      <PageHeader label={copy("About")} title={copy(manifestoTitle)} description={copy("Jurnalisme sedang berubah, begitu pula orang-orang di baliknya. Kreator, jurnalis, dan organisasi media bisa saling belajar untuk memperkuat informasi publik.")} />
      <div className='db-actions'><ActionButton href={copy("/about/manifesto")} label={copy("Baca manifesto")} /></div>
      <Section title={copy("A New Chapter. The Same Commitment.")}>
        <div className='db-editorial-story'>
          <div className='db-prose'>
            <p>{copy(POSITIONING)}</p>
            <p>{copy(PURPOSE)}</p>
          </div>
          <EditorialPhoto slot='about-archive' />
        </div>
      </Section>
      <Section title='One ecosystem. Many places to grow.' stacked>
        <p className='db-prose'>Distrik Berisik dibangun dari keyakinan bahwa suara yang berisi dapat menggerakkan perubahan. Kami ingin mempertemukan manusia, meningkatkan kapasitas, dan menjaga kualitas informasi.</p>
        <p className='db-prose'>Newsroom, Library, Lab, Academy, Plaza, Studio, Forum, Gateway, dan Town Hall menggambarkan ruang dalam ekosistem Distrik Berisik.</p>
      </Section>
      <Section title={copy("Mengapa kami hadir")}><ContentGrid items={mapCopy(purpose, copy)} /></Section>
      <div className='db-actions'><ActionButton href='/people' label='Meet our people' /></div>
      <JoinCallout />
    </>
  )
}

function ManifestoPage() {
  const copy = useCopy("Manifesto")
  return (
    <>
      <PageHeader label={copy("Manifesto")} title={copy(manifestoTitle)} description={copy(MISSION)} parent={{ label: 'About', href: '/about' }} />
      <Section title={copy(VALUES)}><ContentGrid items={mapCopy(values, copy)} /></Section>
      <Section title='The world is already loud. Make your voice matter.' stacked>
        <p className='db-prose'>Dunia tidak kekurangan informasi. Yang kita butuhkan adalah orang-orang yang mampu membuat informasi lebih bermakna. Distrik Berisik hadir untuk menjembatani kreativitas, integritas jurnalistik, dan dampak sosial.</p>
        <p className='db-prose'>Empowering Creators. Advancing Journalism. Building a Healthier Information Ecosystem.</p>
      </Section>
      <Section title={copy("Manifesto Distrik Berisik")}>
        <div className='db-prose'>
          <p>{copy("Semua orang berhak mendapatkan informasi yang membantu mereka memahami dunia di sekitarnya. Kami berpijak pada realitas Indonesia, memeriksa apa yang kami ketahui, dan bergerak untuk kepentingan publik.")}</p>
          <p>{copy("Kreator independen dapat tumbuh bersama. Dengan berbagi pengetahuan, memperkuat praktik jurnalistik, dan membuka ruang kolaborasi, kami ikut membangun percakapan publik yang lebih baik.")}</p>
          <p><strong>{copy(SOLIDARITY)}</strong></p>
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
      <PageHeader label={copy("Find Your Voice")} title={copy("Temukan peranmu.")} description={copy("Ketiga peran dapat saling beririsan. Seorang kreator dapat menjalankan peran yang berbeda sesuai kebutuhan karyanya.")} />
      <Section title={copy("Tiga peran kreator")}>
        <div className='db-grid'>
          {roles.map(role => {
            const Icon = roleIcons[role.name]
            return (
              <article key={role.name} className='db-card'>
                <Icon aria-hidden size={28} />
                <h3>{copy(role.name)}</h3>
                <p>{copy(role.description)}</p>
                <p><strong>{copy("Karakteristik.")}</strong> {role.characteristics}</p>
                <p><strong>{copy("Kontribusi.")}</strong> {role.contribution}</p>
              </article>
            )
          })}
        </div>
      </Section>
      <ActionButton href={copy("/creator-network")} label={copy("Jelajahi jaringan")} icon='up-right' />
    </>
  )
}

function AlliancePage() {
  const copy = useCopy("Alliance")
  return (
    <>
      <PageHeader label={copy("Alliance")} title={copy(allianceTitle)} description={copy("Jejaring profesional bagi kreator, jurnalis, dan organisasi media yang ingin belajar, terhubung, dan berkarya bersama.")} />
      <div className='db-alliance-steps'>
        <div><h2>Jalur keanggotaan</h2><div className='db-actions'>
          <ActionButton href={joinPath} label='Informasi pendaftaran' />
          <ActionButton href={findPath.path} label={copy(findPath.title)} />
        </div></div>
        <ol className='db-reading-list'>
          <li>Kenali jalur kreator, jurnalis, atau organisasi media.</li>
          <li>Hubungi tim untuk mengetahui cara mengajukan aplikasi.</li>
          <li>Setiap aplikasi ditinjau sebelum keanggotaan diberikan.</li>
        </ol>
      </div>
      <Section title={copy("Three Worlds. One Mission.")}><ContentGrid items={mapCopy(segments, copy)} /></Section>
      <EditorialPhoto slot='alliance-fieldwork' />
      <Section title='Independent voices. Collective strength.' stacked>
        <p className='db-prose'>Individu yang bekerja independen tidak harus berkembang sendirian. Aliansi DB menjadi ruang berbagi pengetahuan, saling menguatkan, dan membuka kolaborasi.</p>
        <p className='db-prose'>INCA adalah identitas aliansi kreator yang sebelumnya telah dikembangkan.</p>
        <ul className='db-bullets'><li>Creator relations &amp; peer network</li><li>Editorial guidance &amp; learning spaces</li><li>Knowledge and collaboration opportunities</li><li>A shared culture of public responsibility</li></ul>
        <details className='db-quiz-reference'><summary>Catatan Alliance</summary>
          <p>Creator, Journalist, dan Media. Tiga jalur untuk belajar dan berkembang bersama. Setiap aplikasi ditinjau oleh tim.</p>
        </details>
      </Section>
      <Section title='Temukan jalurmu'><Suspense fallback={sectionLoading}><AudienceLinks /></Suspense></Section>
      <Section title={copy("Enam manfaat keanggotaan")}><ContentGrid items={mapCopy(benefits, copy)} /></Section>
      <Section title={copy("Keanggotaan individu dan institusi")}>
        <p className='db-prose'>{copy("Kreator dan jurnalis dapat mengajukan keanggotaan individu. Organisasi media dapat mengajukan keanggotaan institusi. Tim meninjau setiap aplikasi.")}</p>
        <div className='db-actions'>
          <ActionButton href={findPath.path} label={copy(findPath.title)} />
          <a className='db-text-link' href={copy("/creator-network")}>{copy("Jelajahi direktori kreator INCN")}</a>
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
      <PageHeader label={copy(segment.title)} title={copy(segment.description)} description={copy(segment.audience)} parent={{ label: 'Alliance', href: '/alliance' }} />
      <Section title={copy("Tantangan dan manfaat")}>
        <ContentGrid items={[
          { title: copy('Tantangan'), description: copy(segment.challenge) },
          { title: copy('Manfaat'), description: copy(segment.benefits) }
        ]} />
      </Section>
      <Section title={copy("Langkah berikutnya")}>
        <div className='db-actions'>
          <ActionButton href={pathForSegment(segment.title)} label={copy(findPath.title)} />
          <ActionButton href={resolveCmsRoute(snapshot, segment.program) ? segment.program : '/programs'} label={copy("Lihat program terkait")} />
          {segment.tool !== sessionPath && <a className='db-text-link' href={segment.tool}>{copy(pageMetadata.find(page => page.path === segment.tool)?.title ?? 'Lihat panduan terkait')}</a>}
          <a className='db-text-link' href={joinPath}>{copy("Informasi keanggotaan Alliance")}</a>
          <a className='db-text-link' href={sessionPath}>{copy("Informasi Discovery Sessions")}</a>
        </div>
      </Section>
    </>
  )
}

function SessionPage() {
  const copy = useCopy("Discovery Sessions")
  const { snapshot: { contact } } = useCms()
  return (
    <>
      <PageHeader label={copy("Alliance")} title={copy("Discovery Sessions")} description={copy("Kenali sesi yang sesuai dengan tahap perkembangan atau kebutuhan organisasi Anda.")} parent={{ label: 'Alliance', href: '/alliance' }} />
      <div className='db-sessions-layout'>
        <section className='db-sessions-index' aria-labelledby='session-types'>
          <h2 id='session-types'>{copy("Jenis sesi")}</h2>
          <ul>{sessions.map(session => (
            <li key={session.audience}>
              <p className='db-micro'>{copy(session.audience)}</p>
              <h3>{copy(session.title)}</h3>
              <p>{copy(session.description)}</p>
            </li>
          ))}</ul>
        </section>
        <section className='db-sessions-request' aria-labelledby='session-request'>
          <h2 id='session-request'>Hubungi tim</h2>
          <AllianceIntake kind='session' officialUrl={contact.sessionRequestUrl} />
          <div className='db-sessions-guide'>
            <p>Butuh bantuan memilih sesi?</p>
            <a className='db-text-link' href={findPath.path}>{copy(findPath.title)}<ArrowUpRightIcon size={16} aria-hidden /></a>
          </div>
        </section>
      </div>
    </>
  )
}

function ProgramsPage() {
  const copy = useCopy("Programs")
  const programs = usePrograms()
  return (
    <>
      <PageHeader label={copy("Programs")} title={copy(programsTitle)} description={copy(POSITIONING)} />
      <Section title='Program pilihan'><Suspense fallback={sectionLoading}><ProgramHighlights /></Suspense></Section>
      <Section title='Buku program' id='books'><Suspense fallback={sectionLoading}><ProgramBooks /></Suspense></Section>
      <Section title={copy("Direktori program")}>
        <div className='db-grid'>
          {programs.filter(program => program.slug !== 'fellowship').map(program => (
            <article className='db-card' key={program.slug}>
              <p className='db-kicker'>{program.short}</p>
              <h3>{program.title}</h3>
              <p>{program.summary}</p>
              <ActionButton href={copy("/programs/") + program.slug} label={program.inDevelopment ? copy("Lihat status") : copy("Lihat program")} icon='up-right' />
              {!program.inDevelopment && <a className='db-text-link' href={findPath.path}>{copy("Explore your fit")}</a>}
            </article>
          ))}
        </div>
      </Section>
      {programs.some(program => program.slug === 'fellowship') && <a className='db-text-link' href={copy("/programs/fellowship")}>{copy("Distrik Berisik Fellowship")}</a>}
      <EditorialPhoto slot='programs-documentation' />
    </>
  )
}

function ProgramDetail({ program }: { program: ReturnType<typeof usePrograms>[number] }) {
  const copy = useCopy("Detail Program")
  return (
    <>
      <PageHeader label={program.short || copy('Programs')} title={program.title} description={program.summary} parent={{ label: 'Programs', href: '/programs' }} />
      {program.entry.image && <ContentPhoto image={program.entry.image} />}
      {!!program.entry.blocks.length && <ContentBlocks blocks={program.entry.blocks} />}
      <Section title={copy("Latar belakang dan tujuan")}>
        <div className='db-prose'><p>{program.background}</p><p>{program.objectives}</p></div>
      </Section>
      {program.activities.length > 0 && <Section title={program.proposed ? 'Fokus pembelajaran' : copy("Kegiatan")}>
        <ul className='db-bullets'>{program.activities.map(activity => <li key={activity}>{activity}</li>)}</ul>
      </Section>}
      {Boolean(program.outcomes || program.participants || (!program.proposed && program.duration)) &&
        <Section title={copy("Output dan partisipasi")}>
          <ContentGrid items={[
            { title: 'Output program', description: program.outcomes || '' },
            { title: 'Target peserta', description: program.participants || '' },
            { title: 'Durasi', description: program.proposed ? '' : program.duration || '' }
          ].filter(item => item.description)} />
        </Section>}
      <Section title={copy("Status dan informasi pendaftaran")}>
        <div className='db-prose'>
          <p>{program.applicationUrl ? copy("Gunakan kanal resmi pendaftaran untuk melihat ketentuan program.") : 'Hubungi tim untuk informasi program.'}</p>
          <div className='db-actions'>
            <ActionButton href={program.applicationUrl ?? '/contact'} label={program.applicationUrl ? copy("Daftar program") : copy("Tanya tentang program")} />
            <a className='db-text-link' href={findPath.path}>{copy("Explore your fit")}</a>
            <a className='db-text-link' href={copy("/programs")}>{copy("Kembali ke program")}</a>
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
  const role = useCms().preview ? null : new URLSearchParams(window.location.search).get('role')
  const initialRole = role === 'Creator' || role === 'Journalist' || role === 'Media' ? role : ''
  return (
    <>
      <PageHeader label={copy("Tools for Better Journalism")} title={copy(toolsTitle)} description={copy("Panduan untuk membuat informasi yang kredibel, bermakna, dan bertanggung jawab di platform Anda.")} />
      <Section title={copy("Panduan praktik")}><ContentGrid items={mapCopy(toolsOverview, copy)} className='db-editorial-tool-grid' /></Section>
      <Section title='Coba cepat' id='tools-preview' stacked><Suspense fallback={sectionLoading}><ToolPreviews initialRole={initialRole} /></Suspense></Section>
      {visibleEntries(snapshot, 'resources').length > 0 && <EditorialCollection collection='resources' title={copy('Materi panduan')} />}
      <Section title={copy("Better Information Pledge")}>
        <p>{copy("Komitmen sukarela terhadap praktik informasi yang bertanggung jawab.")}</p>
        <ul className='db-bullets'>
          <li>{copy("Question before concluding.")}</li>
          <li>{copy("Verify before publishing.")}</li>
          <li>{copy("Correct when wrong.")}</li>
        </ul>
      </Section>
    </>
  )
}

function FindPathPage() {
  const copy = useCopy("Find Your Path")
  return (
    <>
      <PageHeader label={copy("What’s Your Next Chapter?")} title={copy(findPath.title)} description={copy("Jawab empat pertanyaan untuk menemukan tiga langkah yang sesuai dengan kebutuhan Anda. Hasil langsung tampil di perangkat Anda.")} parent={toolsParent} />
      <FindYourPath />
      <details className='db-quiz-reference'>
        <summary>{copy("Cara rekomendasi bekerja")}</summary>
        <Section title={copy("Pilihan rekomendasi")}>
          <p className='db-prose'>{copy("Rekomendasi mengikuti kebutuhan yang dipilih, lalu menyesuaikan tingkat pengalaman dan format. Gunakan hasil sebagai panduan refleksi untuk memilih langkah berikutnya.")}</p>
          <ContentGrid items={mapCopy(Object.values(pathRecommendations), copy)} />
        </Section>
        <Section title={copy("Contoh roadmap")}>
          <div className='db-grid db-copy-grid'>
            {mapCopy(Object.values(roadmaps), copy).map(item => (
              <article key={item.title} className='db-copy-card'>
                <h3>{item.title}</h3>
                <ol className='db-reading-list'>{item.steps.map(step => <li key={step}>{step}</li>)}</ol>
              </article>
            ))}
          </div>
        </Section>
        <Section title={copy("Empat jenis sesi")}><ContentGrid items={mapCopy(sessions, copy)} /></Section>
        <ActionButton href={sessionPath} label={copy("Lihat informasi sesi")} />
      </details>
    </>
  )
}

function CreatorDnaPage() {
  const copy = useCopy("Creator DNA")
  return (
    <>
      <PageHeader label={copy("Panduan refleksi")} title={copy("Creator DNA")} description={copy("Discover the storyteller within you. Three Roles. One Responsibility.")} parent={toolsParent} />
      <CreatorDna />
      <details className='db-quiz-reference'>
        <summary>{copy("Cara membaca hasil")}</summary>
        <Section title={copy("Cara penghitungan")}>
          <div className='db-prose'>
            <p>{copy("Setiap pilihan memberi satu poin kepada satu peran. Persentasenya adalah jumlah poin dibagi enam, dikali 100. Jika beberapa peran mendapat skor tertinggi yang sama, semua peran itu muncul di hasil.")}</p>
            <p>{copy("Gunakan hasil untuk refleksi atas pilihan saat ini. Seleksi anggota berjalan melalui peninjauan aplikasi.")}</p>
          </div>
        </Section>
        <Section title={copy("Tiga kecenderungan berkarya")}>
          <ContentGrid items={roles.map(role => ({ title: copy(role.name), description: copy(role.tagline) + ' ' + copy(role.description) }))} />
          <ActionButton href={copy("/find-your-voice")} label={copy("Pelajari tiga peran")} />
        </Section>
      </details>
    </>
  )
}

function QualityPage() {
  const copy = useCopy("Quality Check")
  return (
    <>
      <PageHeader label={copy("Quality Check")} title={copy("Ready to Publish?")} description={copy("Gunakan enam kriteria untuk meninjau karya secara bertanggung jawab.")} parent={toolsParent} />
      <QualityCheck />
    </>
  )
}

function DietPage() {
  const copy = useCopy("Information Diet")
  return (
    <>
      <PageHeader label={copy("Information Diet")} title={copy("What’s Your Information Diet?")} description={copy("Perkirakan waktu yang Anda gunakan untuk mengonsumsi informasi berdasarkan kebiasaan harian.")} parent={toolsParent} />
      <InformationDiet />
      <Section title={copy("Input dan rumus")}>
        <div className='db-prose'>
          <ul className='db-bullets'>
            <li>{copy("Waktu layar harian antara 0 hingga 16 jam, dengan kenaikan 0,5 jam.")}</li>
            <li>{copy("Porsi konsumsi informasi antara 0% hingga 100%, dengan kenaikan 5 poin persentase.")}</li>
          </ul>
          <p><strong>{copy("Jam per tahun")}</strong>{copy(" = jam layar per hari × porsi informasi ÷ 100 × 365.")}</p>
          <p><strong>{copy("Hari per tahun")}</strong>{copy(" = jam per tahun ÷ 24.")}</p>
          <p>{copy("Estimasi dibulatkan ke jam terdekat dan satu angka desimal untuk hari.")}</p>
        </div>
        <ActionButton href={copy("/research/beyond-attention")} label={copy("Baca Beyond Attention")} />
      </Section>
    </>
  )
}

function ResearchPage({ detail }: { detail: boolean }) {
  const copy = useCopy("Research")
  const { snapshot } = useCms()
  return (
    <>
      <PageHeader label={detail ? copy("Beyond Attention") : copy("Research")} title={copy(researchQuestion)} description={copy("Kami ingin memahami dampak informasi bagi profesional, praktik jurnalistik, dan audiens.")} parent={detail ? { label: 'Research', href: '/research' } : undefined} />
      <Section title={copy("Tiga fokus riset")}><ContentGrid items={mapCopy(researchAreas, copy)} /></Section>
      {detail ? (
        <>
          <EditorialPhoto slot='research-fieldwork' />
          <Section title={copy("Jenis publikasi")}><ul className='db-bullets'>{publicationTypes.map(item => <li key={item}>{copy(item)}</li>)}</ul></Section>
          {visibleEntries(snapshot, 'projects').length > 0 && <Section title='Proyek riset'><ul className='db-bullets'>{visibleEntries(snapshot, 'projects').map(item => (
            <li key={item.id}>{item.link ? <a className='db-text-link' href={item.link}>{item.title}</a> : item.title}
              {item.description && <p>{item.description}</p>}{item.image && <ContentPhoto image={item.image} />}</li>
          ))}</ul></Section>}
          <Section title={copy("Membaca riset")}>
            <p className='db-prose'>{copy("Publikasi memuat pertanyaan riset, metodologi, sampel, temuan, batasan, ketersediaan data, pendanaan atau konflik kepentingan, dan cara mengutip. Insights membantu pembaca memahami temuan dalam konteks sehari-hari.")}</p>
            <a className='db-text-link' href={copy("/insights")}>{copy("Jelajahi Insights")}</a>
          </Section>
        </>
      ) : <ActionButton href={copy("/research/beyond-attention")} label={copy("Jelajahi Beyond Attention")} />}
      {visibleEntries(snapshot, 'publications').length > 0 && <EditorialCollection collection='publications' title={copy('Publikasi riset')} />}
      <Section title={copy("Information Diet")}>
        <p className='db-prose'>{copy("Mulai dengan memperkirakan berapa banyak waktu yang Anda habiskan untuk mengonsumsi informasi.")}</p>
        <ActionButton href={copy("/tools/information-diet")} label={copy("Coba Information Diet")} />
      </Section>
    </>
  )
}

function InsightsPage() {
  const copy = useCopy("Insights")
  const { snapshot } = useCms()
  return (
    <>
      <PageHeader label={copy("Editorial")} title={districtPages.newstrict.title} description={districtPages.newstrict.description} />
      <p className='db-prose'>News with context. Questions with consequence.</p>
      <p className='db-prose'>Newstrict membahas cara informasi dibuat, diperiksa, dan dipahami. Rubrik kami mencakup praktik verifikasi, perkembangan media, dan kerja kreator independen.</p>
      {visibleEntries(snapshot, 'articles').length > 0 && <EditorialCollection collection='articles' title={copy('Artikel terbaru')} filters />}
      {visibleEntries(snapshot, 'opportunities').length > 0 && <EditorialCollection collection='opportunities' title={copy('Peluang')} />}
      {visibleEntries(snapshot, 'rubrics').length > 0 && <Section title='Rubrik Newstrict'>
        <EditorialPhoto slot='insights-editorial' />
        <div className='db-grid'>
          {visibleEntries(snapshot, 'rubrics').map(item => (
            <article key={item.id} className='db-card'>
              {item.image && <ContentPhoto image={item.image} />}
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </Section>}
      <Section title={copy("Independensi editorial")} stacked>
        <p className='db-prose'>{copy("Keputusan editorial mengikuti kepentingan publik. Informasi tentang dukungan donor dan mitra dicantumkan sesuai relevansinya.")}</p>
      </Section>
    </>
  )
}

function SupportPage({ item }: { item?: (typeof supportRoutes)[number] }) {
  const copy = useCopy("Support Us")
  if (item) {
    return (
      <>
        <PageHeader label={copy("Support Us")} title={copy(item.title)} description={copy(item.description)} parent={{ label: 'Support Us', href: '/support' }} />
        <Section title={copy("Informasi yang dapat disiapkan")}>
          <ul className='db-bullets'>{item.details.map(detail => <li key={detail}>{copy(detail)}</li>)}</ul>
        </Section>
        <Section title={copy("Langkah berikutnya")}>
          <p className='db-prose'>{item.path === '/support/funding' ? 'Hubungi tim untuk membahas bentuk dukungan.' : copy(item.status)}</p>
          <AllianceIntake kind='support' topic={supportTopics[supportRoutes.indexOf(item)]} />
        </Section>
      </>
    )
  }

  return (
    <>
      <PageHeader label={copy("Support Us")} title={copy(supportTitle)} description={copy("Dukung ekosistem informasi melalui dana, teknologi, keahlian, atau akses institusional.")} />
      <Section title={copy("Tiga jalur dukungan")}><ContentGrid items={mapCopy(supportRoutes, copy)} /></Section>
      <Section title={copy("Independensi editorial")}>
        <p className='db-prose'>{copy("Dukungan memperkuat kerja Distrik Berisik. Keputusan editorial tetap berada pada tim editorial.")}</p>
      </Section>
    </>
  )
}

function CreatorDirectoryEntry({ creator }: { creator: Creator }) {
  const copy = useCopy('Direktori Kreator')
  const title = creator.name ?? copy('Profil ') + copy(creator.role)
  return (
    <article className='db-creator-entry'>
      {creator.photo && <EditorialPhoto slot='creator-portrait' photo={creator.photo} />}
      <div>
        <h3><a className='db-text-link' href={'/creator-network/' + creator.slug}>{title}</a></h3>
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
      <PageHeader label={copy("Indonesia News Creator Network")} title={copy(SOLIDARITY)} description="Jejaring kreator informasi dari berbagai bidang dan wilayah di Indonesia." />
      {creators.length > 0 && <Section title={copy("Direktori kreator")}>
        <div className='db-filters'>
          <label className='db-field'>{copy("Cari kreator")}<Input type='search' placeholder={copy("Nama, wilayah, atau bidang")} value={query} onChange={event => setQuery(event.target.value)} />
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
      <PageHeader label={copy(creator.role)} title={title} description={creator.bio ?? ''} parent={{ label: 'Indonesia News Creator Network', href: '/creator-network' }} />
      {!!creator.entry.blocks.length && <ContentBlocks blocks={creator.entry.blocks} />}
      <Section title={copy("Tentang profil")}>
        <div className='db-profile'>
          <EditorialPhoto slot='creator-portrait' photo={creator.photo} />
          <dl>
            <div><dt>{copy("Nama")}</dt><dd>{creator.name}</dd></div>
            <div><dt>{copy("Kategori")}</dt><dd>{copy(creator.role)}</dd></div>
            {creator.location && <div><dt>{copy("Lokasi")}</dt><dd>{creator.location}</dd></div>}
            {creator.field && <div><dt>{copy("Bidang")}</dt><dd>{creator.field}</dd></div>}
          </dl>
        </div>
      </Section>
      <ActionButton href={copy("/creator-network")} label={copy("Kembali ke direktori")} />
    </>
  )
}

function JoinPage() {
  const copy = useCopy("Join Us")
  const { snapshot: { contact } } = useCms()
  return (
    <>
      <PageHeader label={copy("Join Us")} title={copy("Join the Alliance")} description="Kenali keanggotaan individu dan institusi di Alliance." parent={{ label: 'Alliance', href: '/alliance' }} />
      <Section title="Keanggotaan Alliance">
        <p className='db-prose'>Alliance mempertemukan kreator, jurnalis, dan organisasi media untuk berbagi pengetahuan dan membangun kolaborasi.</p>
        <div className='db-actions'>
          <a className='db-text-link' href='/alliance'>Baca manfaat keanggotaan</a>
        </div>
        <AllianceIntake kind='application' officialUrl={contact.registrationUrl} />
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
      <PageHeader label={copy("Contact")} title={copy("Mari terhubung.")} description={copy("Hubungi Distrik Berisik untuk pertanyaan umum, kemitraan, atau peluang kolaborasi.")} />
      <Section title={copy("Informasi kontak")}>
        <div className='db-grid db-copy-grid'>
          <article className='db-copy-card'>
            <h3>{copy("Pertanyaan umum")}</h3>
            <a className='db-text-link' href={'mailto:' + contact.email}>{contact.email}</a>
          </article>
          <article className='db-copy-card'>
            <h3>{copy("Kemitraan")}</h3>
            <a className='db-text-link' href={'mailto:' + (contact.partnershipEmail || contact.email) + '?subject=Kemitraan%20Distrik%20Berisik'}>Hubungi tim kemitraan</a>
          </article>
          <article className='db-copy-card'>
            <h3>{copy("Kolaborasi")}</h3>
            <a className='db-text-link' href={'mailto:' + contact.email + '?subject=Kolaborasi%20Distrik%20Berisik'}>Kirim usulan kolaborasi</a>
          </article>
        </div>
      </Section>
      <Section title={copy("Media sosial")}>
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

const DistrictPageContent = lazy(() => import('@/components/district-sections').then(module => ({ default: module.DistrictPageContent })))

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
    case '/100-voices':
      return districtPage && <>
        <PageHeader label={districtCopy(districtPage.title)} title={districtCopy(districtPage.title)} description={districtCopy(districtPage.description)} />
        <div className='db-section'>
          <Suspense fallback={sectionLoading}><DistrictPageContent path={path} /></Suspense>
        </div>
      </>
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
    case '/newstrict': return <InsightsPage />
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
          <PageHeader label={copy("404")} title={copy(missingPage.title)} description={copy(missingPage.description)} />
          <a href='/' className='db-text-link'>{copy("Kembali ke Home ")}<ArrowUpRightIcon size={16} aria-hidden /></a>
          <Section title={copy("Jelajahi situs")}><ContentGrid items={mapCopy(overview, copy)} /></Section>
        </>
      )
    }
  }
}

const ProgramBooks = lazy(() => import('./components/program-books'))
const ProgramHighlights = lazy(() => import('./components/district-sections').then(module => ({ default: module.FeaturedPrograms })))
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

  const menus = publicMenus(snapshot)
  const section = path.split('/')[1]
  return (
    <div className='db-site' data-edition={publicEditions[section] ?? 'district'}>
      <a className='db-skip-link' href='#home'>Langsung ke isi</a>
      <Masthead brand={brand} links={menus.navigation} current={path}
        cta={{ path: navigation.navCta.href, label: navigation.navCta.label === 'Join Us' ? 'Kenali Alliance' : navigation.navCta.label }} />
      <main id='home' tabIndex={-1} className={path === '/' ? 'db-directory-main' : 'db-container db-main db-editorial'}>
        {path === '/' ? <PublicHome brand={brand} /> : <Interior path={path} />}
      </main>
      <PublicFooter brand={brand} links={menus.footer} current={path} />
    </div>
  )
}

export default function Site({ snapshot = seedCms, pathname = window.location.pathname, preview = false, images }: {
  snapshot?: CmsSnapshot; pathname?: string; preview?: boolean; images?: Record<string, string>
}) {
  return <CmsProvider snapshot={snapshot} preview={preview} images={images}>
    <SiteView path={normalizePath(pathname)} />
  </CmsProvider>
}
