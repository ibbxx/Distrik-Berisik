import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { ArrowUpRightIcon, FileTextIcon, MessageSquareIcon, SearchIcon } from 'lucide-react'
import Elias, { InkButton } from '@/components/ui/elias-author-hero'
import GlassFolder from '@/components/ui/glass-folder-cards'
import type { ArtPreset } from '@/components/ui/glass-folder-cards'
import FindYourPath from '@/components/find-your-path'
import CreatorDna from '@/components/creator-dna'
import QualityCheck from '@/components/quality-check'
import InformationDiet from '@/components/information-diet'
import AllianceIntake from '@/components/alliance-intake'
import EditorialPhoto from '@/components/editorial-photo'
import EditorialSimulation from '@/components/editorial-simulation'
import { downloadTextFile } from '@/lib/utils'
import Home from './demo'
import {
  benefits, BRAND, contact, creators, documentTitle, FOOTER_MOTTO, HERO, missingPage, MISSION, navigation, normalizePath,
  overview, pageMetadata, PENDING, POSITIONING, programs, purpose, PURPOSE, roles, sitePages, SOLIDARITY, VALUES, values
} from './content/site'
import type { Role } from './content/site'
import {
  allianceTitle, editorialFormats, editorialSimulation, findPath, insightsTitle, joinPath, manifestoTitle,
  pathRecommendations, programsTitle, proposedProjects, publicationTypes,
  researchAreas, researchQuestion, roadmaps, rubrics, segments, sessionPath, sessions, supportRoutes,
  supportTitle, toolsOverview, toolsTitle
} from './content/blueprint'
import './assets/elias/fonts.css'
import './site.css'
import './editorial.css'

type ContentItem = { title: string; description: string; path?: string; action?: { label: string; path: string } }
type Crumb = { label: string; href: string }
type Creator = (typeof creators)[number]

const roleIcons = { Investigator: SearchIcon, Explainer: FileTextIcon, Commentator: MessageSquareIcon }
const folderArt: Record<Role, ArtPreset> = { Investigator: 'aurora', Explainer: 'glacier', Commentator: 'ember' }
const searchText = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('id')
const pathForSegment = (title: string) => findPath.path + '?segment=' + title.toLowerCase()

function PageHeader({ label, title, description, parent }: {
  label: string; title: string; description: string; parent?: Crumb
}) {
  return (
    <header className='db-page-header'>
      {parent && (
        <nav aria-label='Breadcrumb' className='db-breadcrumb'>
          <a href='/'>Home</a>
          <span aria-hidden>/</span>
          <a href={parent.href}>{parent.label}</a>
          <span aria-hidden>/</span>
          <span aria-current='page'>{title}</span>
        </nav>
      )}
      <p className='db-label'>{label}</p>
      <h1>{title}</h1>
      <p className='db-lead'>{description}</p>
    </header>
  )
}

function Section({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <section className='db-section' id={id}>
      <h2>{title}</h2>
      {children}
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
  return (
    <section className='db-callout'>
      <div>
        <h2>Join the Alliance</h2>
        <p>Pelajari proses untuk kreator, jurnalis, dan organisasi media.</p>
      </div>
      <InkButton href={joinPath} label='Join Us' icon='up-right' />
    </section>
  )
}

function HomeOverview() {
  return (
    <div className='db-overview db-editorial'>
      <div className='db-container'>
        <Section title='What’s Your Next Chapter?'>
          <ContentGrid items={segments.map(segment => ({
            ...segment,
            action: { label: 'Mulai sebagai ' + segment.title, path: pathForSegment(segment.title) }
          }))} />
        </Section>
        <section className='db-section db-editorial-story' aria-labelledby='home-story'>
          <div>
            <h2 id='home-story'>A New Chapter. The Same Commitment.</h2>
            <p className='db-prose'>Kreator, jurnalis, dan organisasi media membawa pengalaman berbeda. Distrik Berisik mempertemukan ketiganya untuk belajar, berkolaborasi, dan memperkuat kualitas informasi publik.</p>
            <InkButton href='/about' label='Tentang Distrik Berisik' icon='up-right' />
          </div>
          <EditorialPhoto slot='home-story' />
        </section>
      </div>
      <section className='db-section db-editorial-tools' aria-labelledby='home-tools'>
        <div className='db-container'>
          <header className='db-editorial-tools-heading'>
            <h2 id='home-tools'>{toolsTitle}</h2>
            <a className='db-text-link' href='/tools'>Semua alat <ArrowUpRightIcon size={16} aria-hidden /></a>
          </header>
          <ContentGrid items={toolsOverview} className='db-editorial-tool-grid' />
        </div>
      </section>
      <div className='db-container'>
        <Section title='Jelajahi Distrik Berisik'>
          <ContentGrid items={overview.filter(item => item.path !== '/about' && item.path !== '/tools')} />
        </Section>
        <JoinCallout />
      </div>
    </div>
  )
}

function AboutPage() {
  return (
    <>
      <PageHeader label='About' title={manifestoTitle} description='Jurnalisme sedang berubah, begitu pula orang-orang di baliknya. Kreator, jurnalis, dan organisasi media bisa saling belajar untuk memperkuat informasi publik.' />
      <div className='db-actions'><InkButton href='/about/manifesto' label='Baca manifesto' /></div>
      <Section title='A New Chapter. The Same Commitment.'>
        <div className='db-editorial-story'>
          <div className='db-prose'>
            <p>{POSITIONING}</p>
            <p>{PURPOSE}</p>
          </div>
          <EditorialPhoto slot='about-archive' />
        </div>
      </Section>
      <Section title='Mengapa kami hadir'><ContentGrid items={purpose} /></Section>
      <JoinCallout />
    </>
  )
}

function ManifestoPage() {
  return (
    <>
      <PageHeader label='Manifesto' title={manifestoTitle} description={MISSION} parent={{ label: 'About', href: '/about' }} />
      <Section title={VALUES}><ContentGrid items={values} /></Section>
      <Section title='Manifesto Distrik Berisik'>
        <div className='db-prose'>
          <p>Semua orang berhak mendapatkan informasi yang membantu mereka memahami dunia di sekitarnya. Kami berpijak pada realitas Indonesia, memeriksa apa yang kami ketahui, dan bergerak untuk kepentingan publik.</p>
          <p>Kreator independen dapat tumbuh bersama. Dengan berbagi pengetahuan, memperkuat praktik jurnalistik, dan membuka ruang kolaborasi, kami ikut membangun percakapan publik yang lebih baik.</p>
          <p><strong>{SOLIDARITY}</strong></p>
        </div>
      </Section>
      <JoinCallout />
    </>
  )
}

function VoicePage() {
  return (
    <>
      <PageHeader label='Find Your Voice' title='Temukan peranmu.' description='Ketiga peran dapat saling beririsan. Seorang kreator dapat menjalankan peran yang berbeda sesuai kebutuhan karyanya.' />
      <Section title='Tiga peran kreator'>
        <div className='db-grid'>
          {roles.map(role => {
            const Icon = roleIcons[role.name]
            return (
              <article key={role.name} className='db-card'>
                <Icon aria-hidden size={28} />
                <h3>{role.name}</h3>
                <p>{role.description}</p>
                <p><strong>Karakteristik.</strong> {role.characteristics}</p>
                <p><strong>Kontribusi.</strong> {role.contribution}</p>
              </article>
            )
          })}
        </div>
      </Section>
      <InkButton href='/creator-network' label='Jelajahi jaringan' icon='up-right' />
    </>
  )
}

function AlliancePage() {
  return (
    <>
      <PageHeader label='Alliance' title={allianceTitle} description='Jejaring profesional bagi kreator, jurnalis, dan organisasi media yang ingin belajar, terhubung, dan berkarya bersama.' />
      <Section title='Three Worlds. One Mission.'><ContentGrid items={segments} /></Section>
      <EditorialPhoto slot='alliance-fieldwork' />
      <Section title='Enam manfaat keanggotaan'><ContentGrid items={benefits} /></Section>
      <Section title='Keanggotaan individu dan institusi'>
        <p className='db-prose'>Kreator dan jurnalis dapat mengajukan keanggotaan individu. Organisasi media dapat mengajukan keanggotaan institusi. Tim meninjau setiap aplikasi.</p>
        <div className='db-actions'>
          <InkButton href={findPath.path} label={findPath.title} />
          <a className='db-text-link' href='/creator-network'>Jelajahi direktori kreator INCN</a>
        </div>
      </Section>
      <JoinCallout />
    </>
  )
}

function AllianceSegment({ segment }: { segment: (typeof segments)[number] }) {
  return (
    <>
      <PageHeader label={segment.title} title={segment.description} description={segment.audience} parent={{ label: 'Alliance', href: '/alliance' }} />
      <Section title='Tantangan dan manfaat'>
        <ContentGrid items={[
          { title: 'Tantangan', description: segment.challenge },
          { title: 'Manfaat', description: segment.benefits }
        ]} />
      </Section>
      <Section title='Langkah berikutnya'>
        <div className='db-actions'>
          <InkButton href={pathForSegment(segment.title)} label={findPath.title} />
          <InkButton href={segment.program} label='Lihat program terkait' />
          {segment.tool !== sessionPath && <a className='db-text-link' href={segment.tool}>{pageMetadata.find(page => page.path === segment.tool)?.title ?? 'Lihat panduan terkait'}</a>}
          <a className='db-text-link' href={joinPath}>Siapkan aplikasi Alliance</a>
          <a className='db-text-link' href={sessionPath}>Siapkan permintaan sesi</a>
        </div>
      </Section>
    </>
  )
}

function SessionPage() {
  return (
    <>
      <PageHeader label='Alliance' title='Discovery Sessions' description='Kenali sesi yang sesuai dengan tahap perkembangan atau kebutuhan organisasi Anda.' parent={{ label: 'Alliance', href: '/alliance' }} />
      <Section title='Siapkan permintaan sesi'>
        <AllianceIntake kind='session' officialUrl={contact.sessionRequestUrl} />
      </Section>
      <Section title='Jenis sesi'><ContentGrid items={sessions} /></Section>
      <Section title='Ketersediaan'>
        <div className='db-prose'>
          <p>{contact.sessionRequestUrl ? 'Tim meninjau permintaan yang masuk melalui kanal resmi.' : 'Kanal permintaan, jadwal, dan perkiraan waktu tanggapan menunggu konfirmasi.'}</p>
          <p>Alur yang direncanakan mencakup pengajuan dengan persetujuan data, tanda terima, peninjauan, penjadwalan jika tersedia, dan tindak lanjut roadmap 30–90 hari.</p>
        </div>
        <InkButton href={findPath.path} label={findPath.title} />
      </Section>
    </>
  )
}

function ProgramsPage() {
  return (
    <>
      <PageHeader label='Programs' title={programsTitle} description={POSITIONING} />
      <Section title='Direktori program'>
        <div className='db-grid'>
          {programs.filter(program => program.slug !== 'fellowship').map(program => (
            <article className='db-card' key={program.slug}>
              <p className='db-kicker'>{program.short}</p>
              <h3>{program.title}</h3>
              <p>{program.summary}</p>
              <InkButton href={'/programs/' + program.slug} label={program.inDevelopment ? 'Lihat status' : 'Lihat program'} icon='up-right' />
              {!program.inDevelopment && <a className='db-text-link' href={findPath.path}>Explore your fit</a>}
            </article>
          ))}
        </div>
      </Section>
      <a className='db-text-link' href='/programs/fellowship'>Distrik Berisik Fellowship</a>
      <EditorialPhoto slot='programs-documentation' />
    </>
  )
}

function ProgramDetail({ program }: { program: (typeof programs)[number] }) {
  if (program.inDevelopment) {
    return (
      <PageHeader label='In Development' title={program.title} description={program.summary} parent={{ label: 'Programs', href: '/programs' }} />
    )
  }

  return (
    <>
      <PageHeader label={program.short} title={program.title} description={program.summary} parent={{ label: 'Programs', href: '/programs' }} />
      <Section title='Latar belakang dan tujuan'>
        <div className='db-prose'><p>{program.background}</p><p>{program.objectives}</p></div>
      </Section>
      <Section title={program.proposed ? 'Rancangan kegiatan' : 'Kegiatan'}>
        {program.activities.length ? <ul className='db-bullets'>{program.activities.map(activity => <li key={activity}>{activity}</li>)}</ul> : <p>{PENDING}</p>}
      </Section>
      <Section title='Output dan partisipasi'>
        <ContentGrid items={[
          { title: 'Output program', description: program.outcomes ?? PENDING },
          { title: 'Target peserta', description: program.participants ?? PENDING },
          { title: 'Durasi', description: program.duration ?? PENDING }
        ]} />
      </Section>
      <Section title='Status dan informasi pendaftaran'>
        <div className='db-prose'>
          <p>{program.applicationUrl ? 'Gunakan kanal resmi pendaftaran untuk melihat ketentuan program.' : 'Jadwal, persyaratan, mentor, mitra, biaya, pendanaan, dan kanal pendaftaran menunggu konfirmasi.'}</p>
          <div className='db-actions'>
            <InkButton href={program.applicationUrl ?? '/contact'} label={program.applicationUrl ? 'Daftar program' : 'Tanya tentang program'} />
            <a className='db-text-link' href={findPath.path}>Explore your fit</a>
            <a className='db-text-link' href='/programs'>Kembali ke program</a>
          </div>
        </div>
      </Section>
    </>
  )
}

const toolsParent = { label: 'Tools', href: '/tools' }

function ToolsPage() {
  return (
    <>
      <PageHeader label='Tools for Better Journalism' title={toolsTitle} description='Panduan untuk membuat informasi yang kredibel, bermakna, dan bertanggung jawab di platform Anda.' />
      <Section title='Panduan praktik'><ContentGrid items={toolsOverview} className='db-editorial-tool-grid' /></Section>
      <Section title='Research Kit dan Editorial Support'>
        <ContentGrid items={[
          { title: 'Research Kit', description: 'Rencana kumpulan templat riset, panduan wawancara, penelusuran sumber, verifikasi, dan koreksi. Templat unduhan belum tersedia.' },
          { title: 'Editorial Support', description: 'Rencana pendampingan berdasarkan kebutuhan, format, tenggat, dan tautan karya opsional. Kanal pengajuan belum tersedia. Lindungi identitas sumber rahasia saat berbagi materi.' }
        ]} />
      </Section>
      <Section title='Better Information Pledge'>
        <p>Komitmen sukarela terhadap praktik informasi yang bertanggung jawab.</p>
        <ul className='db-bullets'>
          <li>Question before concluding.</li>
          <li>Verify before publishing.</li>
          <li>Correct when wrong.</li>
        </ul>
      </Section>
    </>
  )
}

function FindPathPage() {
  return (
    <>
      <PageHeader label='What’s Your Next Chapter?' title={findPath.title} description='Jawab empat pertanyaan untuk menemukan tiga langkah yang sesuai dengan kebutuhan Anda. Hasil langsung tampil di perangkat Anda.' parent={toolsParent} />
      <FindYourPath />
      <details className='db-quiz-reference'>
        <summary>Cara rekomendasi bekerja</summary>
        <Section title='Pilihan rekomendasi'>
          <p className='db-prose'>Rekomendasi mengikuti kebutuhan yang dipilih, lalu menyesuaikan tingkat pengalaman dan format. Gunakan hasil sebagai panduan refleksi untuk memilih langkah berikutnya.</p>
          <ContentGrid items={Object.values(pathRecommendations)} />
        </Section>
        <Section title='Contoh roadmap'>
          <div className='db-grid db-copy-grid'>
            {Object.values(roadmaps).map(item => (
              <article key={item.title} className='db-copy-card'>
                <h3>{item.title}</h3>
                <ol className='db-reading-list'>{item.steps.map(step => <li key={step}>{step}</li>)}</ol>
              </article>
            ))}
          </div>
        </Section>
        <Section title='Empat jenis sesi'><ContentGrid items={sessions} /></Section>
        <InkButton href={sessionPath} label='Lihat informasi sesi' />
      </details>
    </>
  )
}

function CreatorDnaPage() {
  return (
    <>
      <PageHeader label='Panduan refleksi' title='Creator DNA' description='Discover the storyteller within you. Three Roles. One Responsibility.' parent={toolsParent} />
      <CreatorDna />
      <details className='db-quiz-reference'>
        <summary>Cara membaca hasil</summary>
        <Section title='Cara penghitungan'>
          <div className='db-prose'>
            <p>Setiap pilihan memberi satu poin kepada satu peran. Persentasenya adalah jumlah poin dibagi enam, dikali 100. Jika beberapa peran mendapat skor tertinggi yang sama, semua peran itu muncul di hasil.</p>
            <p>Gunakan hasil untuk refleksi atas pilihan saat ini. Seleksi anggota berjalan melalui peninjauan aplikasi.</p>
          </div>
        </Section>
        <Section title='Tiga kecenderungan berkarya'>
          <ContentGrid items={roles.map(role => ({ title: role.name, description: role.tagline + ' ' + role.description }))} />
          <InkButton href='/find-your-voice' label='Pelajari tiga peran' />
        </Section>
      </details>
    </>
  )
}

function QualityPage() {
  return (
    <>
      <PageHeader label='Quality Check' title='Ready to Publish?' description='Gunakan enam kriteria untuk meninjau karya secara bertanggung jawab.' parent={toolsParent} />
      <QualityCheck />
    </>
  )
}

function DietPage() {
  return (
    <>
      <PageHeader label='Information Diet' title='What’s Your Information Diet?' description='Perkirakan waktu yang Anda gunakan untuk mengonsumsi informasi berdasarkan kebiasaan harian.' parent={toolsParent} />
      <InformationDiet />
      <Section title='Input dan rumus'>
        <div className='db-prose'>
          <ul className='db-bullets'>
            <li>Waktu layar harian antara 0 hingga 16 jam, dengan kenaikan 0,5 jam.</li>
            <li>Porsi konsumsi informasi antara 0% hingga 100%, dengan kenaikan 5 poin persentase.</li>
          </ul>
          <p><strong>Jam per tahun</strong> = jam layar per hari × porsi informasi ÷ 100 × 365.</p>
          <p><strong>Hari per tahun</strong> = jam per tahun ÷ 24.</p>
          <p>Estimasi dibulatkan ke jam terdekat dan satu angka desimal untuk hari.</p>
        </div>
        <InkButton href='/research/beyond-attention' label='Baca Beyond Attention' />
      </Section>
    </>
  )
}

function ResearchPage({ detail }: { detail: boolean }) {
  return (
    <>
      <PageHeader label={detail ? 'Beyond Attention' : 'Research'} title={researchQuestion} description='Kami ingin memahami dampak informasi bagi profesional, praktik jurnalistik, dan audiens.' parent={detail ? { label: 'Research', href: '/research' } : undefined} />
      <Section title='Tiga fokus riset'><ContentGrid items={researchAreas} /></Section>
      {detail ? (
        <>
          <EditorialPhoto slot='research-fieldwork' />
          <Section title='Jenis publikasi'><ul className='db-bullets'>{publicationTypes.map(item => <li key={item}>{item}</li>)}</ul></Section>
          <Section title='Usulan proyek'><ul className='db-bullets'>{proposedProjects.map(item => <li key={item}>{item}</li>)}</ul></Section>
          <Section title='Membaca riset'>
            <p className='db-prose'>Publikasi memuat pertanyaan riset, metodologi, sampel, temuan, batasan, ketersediaan data, pendanaan atau konflik kepentingan, dan cara mengutip. Insights membantu pembaca memahami temuan dalam konteks sehari-hari.</p>
            <a className='db-text-link' href='/insights'>Jelajahi Insights</a>
          </Section>
        </>
      ) : <InkButton href='/research/beyond-attention' label='Jelajahi Beyond Attention' />}
      <Section title='Information Diet'>
        <p className='db-prose'>Mulai dengan memperkirakan berapa banyak waktu yang Anda habiskan untuk mengonsumsi informasi.</p>
        <InkButton href='/tools/information-diet' label='Coba Information Diet' />
      </Section>
    </>
  )
}

function InsightsPage() {
  return (
    <>
      <PageHeader label='Editorial' title={insightsTitle} description='Stay Critical. Jelajahi dunia media, praktik jurnalistik, dan masyarakat digital.' />
      <Section title='Pratinjau editorial'>
        <p className='db-prose'>Judul di bawah menggambarkan cakupan setiap rubrik. Naskah terbit akan dilengkapi penulis, tanggal, sumber, dan riwayat koreksi bila tersedia.</p>
        <EditorialPhoto slot='insights-editorial' />
        <div className='db-grid'>
          {rubrics.map(item => (
            <article key={item.title} className='db-card'>
              <p className='db-kicker'>{item.title}</p>
              <h3>{item.sample}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </Section>
      <Section title='Format editorial yang direncanakan'><ContentGrid items={editorialFormats} /></Section>
      <Section title='Independensi editorial'>
        <p className='db-prose'>Keputusan editorial mengikuti kepentingan publik. Informasi tentang dukungan donor dan mitra dicantumkan sesuai relevansinya.</p>
      </Section>
    </>
  )
}

function SupportPage({ item }: { item?: (typeof supportRoutes)[number] }) {
  if (item) {
    return (
      <>
        <PageHeader label='Support Us' title={item.title} description={item.description} parent={{ label: 'Support Us', href: '/support' }} />
        <Section title='Informasi yang dapat disiapkan'>
          <ul className='db-bullets'>{item.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
        </Section>
        <Section title='Langkah berikutnya'>
          <p className='db-prose'>{item.status} Di halaman kontak, Anda dapat menyiapkan dan mengunduh draf pesan.</p>
          <InkButton href='/contact' label='Siapkan draf kontak' />
        </Section>
      </>
    )
  }

  return (
    <>
      <PageHeader label='Support Us' title={supportTitle} description='Dukung ekosistem informasi melalui dana, teknologi, keahlian, atau akses institusional.' />
      <Section title='Tiga jalur dukungan'><ContentGrid items={supportRoutes} /></Section>
      <Section title='Independensi editorial'>
        <p className='db-prose'>Dukungan memperkuat kerja Distrik Berisik. Keputusan editorial tetap berada pada tim editorial.</p>
      </Section>
    </>
  )
}

function CreatorFolder({ creator }: { creator: Creator }) {
  const ref = useRef<HTMLElement>(null)
  const [width, setWidth] = useState(260)
  const title = creator.name ?? 'Profil ' + creator.role

  useEffect(() => {
    const card = ref.current
    if (!card) return

    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.min(340, Math.floor(entry.contentRect.width)))
    })
    observer.observe(card)
    return () => observer.disconnect()
  }, [])

  return (
    <article className='db-creator-folder' ref={ref}>
      <GlassFolder
        label={title}
        meta={creator.name ? creator.role : 'Data menyusul'}
        width={width}
        art={folderArt[creator.role]}
        image={creator.photo?.src}
        tone={creator.role === 'Commentator' ? 'dark' : 'light'}
        action='none'
        files={[{ name: 'Lihat profil', meta: creator.role, href: '/creator-network/' + creator.slug }]}
      />
      <p>{creator.location ?? 'Lokasi menyusul'} · {creator.field ?? 'Bidang menyusul'}</p>
    </article>
  )
}

function NetworkPage() {
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<Role | 'All'>('All')
  const keyword = searchText(query.trim())
  const shown = creators.filter(creator =>
    (role === 'All' || creator.role === role)
    && searchText([creator.name, creator.role, creator.location, creator.field].join(' ')).includes(keyword)
  )

  return (
    <>
      <PageHeader label='Indonesia News Creator Network' title={SOLIDARITY} description='Temukan kreator informasi dari berbagai bidang dan wilayah Indonesia. Profil berlabel “Data menyusul” menunggu informasi resmi.' />
      <Section title='Direktori kreator'>
        <div className='db-filters'>
          <label className='db-field'>Cari kreator
            <input type='search' placeholder='Nama, wilayah, atau bidang' value={query} onChange={event => setQuery(event.target.value)} />
          </label>
          <div className='db-filter-options' role='group' aria-label='Kategori kreator'>
            {(['All', ...roles.map(item => item.name)] as const).map(category => (
              <button key={category} type='button' aria-pressed={role === category} onClick={() => setRole(category)}>
                {category === 'All' ? 'Semua' : category}
              </button>
            ))}
          </div>
        </div>
        <p className='db-status' role='status'>{shown.length ? `${shown.length} profil ditampilkan.` : 'Belum ada profil yang cocok.'}</p>
        {shown.length > 0 && (
          <div className='db-grid'>
            {shown.map(creator => <CreatorFolder key={creator.slug} creator={creator} />)}
          </div>
        )}
      </Section>
    </>
  )
}

function CreatorProfile({ creator }: { creator: Creator }) {
  const title = creator.name ?? 'Profil ' + creator.role
  return (
    <>
      <PageHeader label={creator.role} title={title} description={creator.bio ?? 'Data profil kreator ini menyusul.'} parent={{ label: 'Indonesia News Creator Network', href: '/creator-network' }} />
      <Section title='Tentang profil'>
        <div className='db-profile'>
          <EditorialPhoto slot='creator-portrait' photo={creator.photo} />
          <dl>
            <div><dt>Nama</dt><dd>{creator.name ?? PENDING}</dd></div>
            <div><dt>Kategori</dt><dd>{creator.role}</dd></div>
            <div><dt>Lokasi</dt><dd>{creator.location ?? PENDING}</dd></div>
            <div><dt>Bidang</dt><dd>{creator.field ?? PENDING}</dd></div>
          </dl>
        </div>
      </Section>
      <InkButton href='/creator-network' label='Kembali ke direktori' />
    </>
  )
}

function ContactDraftForm() {
  const [status, setStatus] = useState('')
  const title = 'Draf pesan kontak'

  function downloadDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const details = [...fields].map(([label, value]) => label + ': ' + String(value).trim()).join('\n')
    downloadTextFile(
      'draf-pesan-distrik-berisik.txt',
      title + ' Distrik Berisik\n\n' + details
    )
    setStatus('Unduhan draf dimulai. Data belum dikirim.')
  }

  return (
    <form onSubmit={downloadDraft} className='db-form' aria-label={title}>
      <p>Formulir ini mengunduh draf ke perangkat Anda. Pengiriman menunggu kanal resmi.</p>
      <label className='db-field'>Nama
        <input name='Nama' autoComplete='name' required maxLength={120} />
      </label>
      <label className='db-field'>Email
        <input name='Email' type='email' autoComplete='email' required maxLength={254} />
      </label>
      <label className='db-field'>Topik
        <select name='Topik' defaultValue='Umum'>
          <option>Umum</option><option>Kemitraan</option><option>Kolaborasi</option><option>Informasi program</option>
        </select>
      </label>
      <label className='db-field'>Pesan
        <textarea name='Pesan' rows={5} required maxLength={2000} />
      </label>
      <div><InkButton label='Unduh draf' type='submit' /></div>
      <p role='status'>{status}</p>
    </form>
  )
}

function JoinPage() {
  return (
    <>
      <PageHeader label='Join Us' title='Join the Alliance' description='Siapkan aplikasi keanggotaan individu sebagai kreator atau jurnalis, atau keanggotaan institusi untuk organisasi media.' parent={{ label: 'Alliance', href: '/alliance' }} />
      <Section title='Proses pendaftaran'>
        <div className='db-prose'>
          <ol className='db-reading-list'>
            {['Discover', 'Apply', 'Review', 'Connect', 'Onboard', 'Develop', 'Contribute'].map(stage => <li key={stage}>{stage}</li>)}
          </ol>
          <p>Siapkan nama, kontak, kota, segmen, level, tautan karya atau profil institusi, kebutuhan, dan motivasi. Aplikasi akan ditinjau tim dengan persetujuan pemrosesan data. Publikasi profil anggota memerlukan persetujuan tersendiri.</p>
          <p>{contact.registrationUrl ? 'Pendaftaran tersedia melalui kanal resmi.' : 'Jadwal, persyaratan, dan kanal resmi pendaftaran menyusul. Anda dapat menyiapkan draf untuk disimpan sendiri.'}</p>
          <p><a className='db-text-link' href='/alliance'>Baca manfaat keanggotaan</a></p>
        </div>
        <AllianceIntake kind='application' officialUrl={contact.registrationUrl} />
      </Section>
    </>
  )
}

function ContactPage() {
  return (
    <>
      <PageHeader label='Contact' title='Mari terhubung.' description='Hubungi Distrik Berisik untuk pertanyaan umum, kemitraan, atau peluang kolaborasi.' />
      <Section title='Informasi kontak'>
        <div className='db-grid db-copy-grid'>
          <article className='db-copy-card'>
            <h3>Pertanyaan umum</h3>
            {contact.email ? <a className='db-text-link' href={'mailto:' + contact.email}>{contact.email}</a> : <p>Email resmi menyusul.</p>}
          </article>
          <article className='db-copy-card'>
            <h3>Kemitraan</h3>
            {contact.partnershipEmail ? <a className='db-text-link' href={'mailto:' + contact.partnershipEmail}>{contact.partnershipEmail}</a> : <p>Kanal kemitraan menyusul.</p>}
          </article>
          <article className='db-copy-card'>
            <h3>Kolaborasi</h3>
            <p>Gunakan topik Kolaborasi pada formulir untuk menyiapkan ringkasan usulan karya, acara, atau pertukaran pengetahuan.</p>
          </article>
        </div>
      </Section>
      <Section title='Formulir kontak'><ContactDraftForm /></Section>
      <Section title='Media sosial'>
        {contact.social.length ? (
          <ul className='db-link-list'>{contact.social.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>
        ) : <p>Tautan akun resmi menyusul.</p>}
      </Section>
    </>
  )
}

function Footer({ path }: { path: string }) {
  return (
    <footer className='db-footer db-editorial'>
      <div className='db-container'>
        <div className='db-footer-top'>
          <div>
            <a href='/' className='db-footer-brand'>{BRAND}</a>
            <p>{HERO}</p>
          </div>
          <nav aria-label='Footer'>
            <ul className='db-link-list'>
              {sitePages.map(item => (
                <li key={item.path}>
                  <a href={item.path} aria-current={path === item.path ? 'page' : item.path !== '/' && path.startsWith(item.path + '/') ? 'location' : undefined}>
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className='db-footer-values'>{FOOTER_MOTTO}</p>
      </div>
    </footer>
  )
}

function Interior({ path }: { path: string }) {
  switch (path) {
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
    case editorialSimulation.path: return (
      <>
        <PageHeader label='Skenario fiktif' title={editorialSimulation.title} description={editorialSimulation.description} parent={toolsParent} />
        <EditorialSimulation />
      </>
    )
    case '/research': return <ResearchPage detail={false} />
    case '/research/beyond-attention': return <ResearchPage detail />
    case '/insights': return <InsightsPage />
    case '/support': return <SupportPage />
    case '/creator-network': return <NetworkPage />
    case '/contact': return <ContactPage />
    default: {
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
          <PageHeader label='404' title={missingPage.title} description={missingPage.description} />
          <a href='/' className='db-text-link'>Kembali ke Home <ArrowUpRightIcon size={16} aria-hidden /></a>
          <Section title='Jelajahi situs'><ContentGrid items={overview} /></Section>
        </>
      )
    }
  }
}

export default function Site() {
  const path = normalizePath(window.location.pathname)
  const metadata = pageMetadata.find(page => page.path === path) ?? missingPage

  useEffect(() => {
    document.title = documentTitle(metadata.title)
    document.querySelector('meta[name="description"]')?.setAttribute('content', metadata.description)
  }, [metadata])

  return (
    <div className='db-site' data-slot='elias'>
      {path === '/' ? <Home><HomeOverview /></Home> : (
        <Elias {...navigation(path)} className='distrik-berisik db-editorial-shell'>
          <main className='db-container db-main db-editorial'><Interior path={path} /></main>
        </Elias>
      )}
      <Footer path={path} />
    </div>
  )
}
