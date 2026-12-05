import { useState, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { visibleEntries } from '@/content/cms'
import { useCms } from '@/content/cms-context'
import { districtPages, ecosystemPillars, featuredPrograms, legacyPolicy, legacyServices } from '@/content/district'
import { Button } from './ui/button'
import { DistrictDialog, PeopleContent, VoicesContent } from './district-people'

export function DistrictLink({ href, children }: { href: string; children: ReactNode }) {
  return <Button asChild variant='outline'><a href={href}>{children}<ArrowUpRight aria-hidden /></a></Button>
}

export function DistrictPageContent({ path }: { path: string }) {
  switch (path) {
    case '/ecosystem': return <EcosystemContent />
    case '/legacy': return <LegacyContent />
    case '/people': return <PeopleContent />
    case '/100-voices': return <VoicesContent />
    default: return null
  }
}

export function EcosystemContent({ home = false }: { home?: boolean }) {
  return <>
    {home && <p className='db-prose'>{districtPages.ecosystem.description}</p>}
    <div className='db-grid db-copy-grid'>
      {ecosystemPillars.map(pillar => (
        <article key={pillar.title} className='db-copy-card'>
          <h3><a className='db-text-link' href={pillar.path}>{pillar.title}</a></h3><p>{pillar.description}</p>
        </article>
      ))}
    </div>
    <div className='db-actions'><DistrictLink href={home ? '#alliance' : '/alliance'}>Explore the Alliance</DistrictLink></div>
  </>
}

export function LegacyContent() {
  const [service, setService] = useState<(typeof legacyServices)[number] | null>(null)
  return <>
    <h2>Stories have value. Impact takes work.</h2>
    <div className='db-grid db-copy-grid'>
      {legacyServices.map(item => (
        <article key={item.title} className='db-copy-card'>
          <h3>{item.title}</h3><p>{item.description}</p>
          <Button type='button' variant='outline' onClick={() => setService(item)}>Explore service<ArrowUpRight aria-hidden /></Button>
        </article>
      ))}
    </div>
    <p className='db-prose mt-4'>{legacyPolicy}</p>
    <div className='db-actions'><DistrictLink href='/contact'>Kontak</DistrictLink><JoinPreview title='Collaborate with us' /></div>
    {service && <DistrictDialog detail={{
      title: 'LEGACY — ' + service.title, description: service.description,
      note: 'Layanan masih dalam pengembangan. Formulir ini merupakan simulasi lokal dan tidak mengirim data.', interest: true,
    }} onClose={() => setService(null)} />}
  </>
}

export function FeaturedPrograms() {
  const { snapshot } = useCms()
  const [selected, setSelected] = useState('cjdp')
  const published = visibleEntries(snapshot, 'programs')
  const items = featuredPrograms.flatMap(program => {
    const entry = published.find(item => item.slug === program.slug)
    return entry ? [{ ...program, entry }] : []
  })
  const active = items.find(item => item.slug === selected) ?? items[0]

  return <>
    <p className='db-prose'>From first story to the next big chapter. Belajar, bereksperimen, dan berkembang bersama.</p>
    {active && <>
      <div className='db-actions' role='group' aria-label='Pilih program'>
        {items.map(item => <Button key={item.slug} type='button' variant={item.slug === active.slug ? 'default' : 'outline'}
          aria-pressed={item.slug === active.slug} onClick={() => setSelected(item.slug)}>{item.label}</Button>)}
      </div>
      <article className='db-card mt-4' aria-live='polite'>
        <h3>{active.heading}</h3><p>{active.description}</p>
        <ul className='db-bullets'>{active.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
        <div className='db-actions'><DistrictLink href={'/programs/' + active.entry.slug}>{active.action}</DistrictLink></div>
      </article>
    </>}
    <div className='db-actions'><DistrictLink href='/programs'>Semua program</DistrictLink></div>
  </>
}

export const pathRoles = [
  { role: 'Creator', title: 'Creators', description: 'Berkarya dengan substansi. Bertumbuh tanpa kehilangan tanggung jawab.' },
  { role: 'Journalist', title: 'Journalists', description: 'Perluas kemampuan bercerita, distribusi, dan koneksi dengan audiens baru.' },
  { role: 'Media', title: 'Media', description: 'Menemukan talenta, memperbarui cara bekerja, dan mengembangkan kolaborasi.' },
] as const

export type PathRole = (typeof pathRoles)[number]['role']

export function AudienceLinks() {
  return <div className='db-grid'>
    {pathRoles.map(item => <article className='db-card' key={item.role}>
      <h3>{item.title}</h3><p>{item.description}</p>
      <DistrictLink href={'/tools?role=' + item.role + '#tools-preview'}>Temukan jalurmu</DistrictLink>
    </article>)}
  </div>
}

const recommendations = [
  { need: 'Learn', title: 'Academy / CJDP', description: 'Bangun fondasi verifikasi, riset, dan storytelling.', href: '/programs' },
  { need: 'Connect', title: 'Alliance', description: 'Temukan jejaring profesional dan kesempatan saling belajar.', href: '/alliance' },
  { need: 'Collaborate', title: 'Collaboration & LEGACY', description: 'Jelajahi kolaborasi editorial dan proyek bersama yang relevan.', href: '/legacy' },
]

const referenceChecks = [
  'Klaim utama telah diverifikasi',
  'Sumber jelas dan bisa dilacak',
  'Konteks dan pihak terkait dipertimbangkan',
  'Privasi serta martabat dihormati',
  'Judul tidak melebih-lebihkan isi',
]

export function HomeTools({ role, need, onRole, onNeed }: {
  role: PathRole | ''; need: string; onRole: (role: PathRole) => void; onNeed: (need: string) => void
}) {
  const [checked, setChecked] = useState<string[]>([])
  const result = recommendations.find(item => item.need === need)
  return <div className='db-grid'>
    <article className='db-card'>
      <h3>Find Your Path</h3>
      <p>Pilih peran dan kebutuhanmu untuk menemukan langkah awal yang relevan.</p>
      <div className='db-actions' role='group' aria-label='Pilih peran'>
        {pathRoles.map(item => <Button key={item.role} type='button' variant={role === item.role ? 'default' : 'outline'}
          aria-pressed={role === item.role} onClick={() => onRole(item.role)}>{item.role}</Button>)}
      </div>
      <div className='db-actions' role='group' aria-label='Pilih kebutuhan'>
        {recommendations.map(item => <Button key={item.need} type='button' variant={need === item.need ? 'default' : 'outline'}
          aria-pressed={need === item.need} onClick={() => onNeed(item.need)}>{item.need}</Button>)}
      </div>
      <div className='mt-4' aria-live='polite'>
        {role && result ? <><p><strong>{role} × {result.need} · {result.title}</strong></p><p>{result.description}</p>
          <div className='db-actions'><DistrictLink href={result.href}>Explore your next step</DistrictLink></div></> :
          <p>Pilih dua opsi untuk menampilkan rekomendasi jalur.</p>}
      </div>
      <div className='db-actions'><DistrictLink href='/tools/find-your-path'>Buka Find Your Path</DistrictLink></div>
    </article>
    <article className='db-card'>
      <h3>Quality Check</h3><p>Checklist sederhana sebelum karya melewati meja editorial.</p>
      <fieldset className='my-3 grid gap-2'>
        <legend className='sr-only'>Pemeriksaan editorial</legend>
        {referenceChecks.map(check => <label key={check} className='flex items-start gap-2'>
          <input type='checkbox' className='mt-1' checked={checked.includes(check)} onChange={event => {
            setChecked(event.currentTarget.checked ? [...checked, check] : checked.filter(item => item !== check))
          }} />{check}
        </label>)}
      </fieldset>
      <p role='status'>{checked.length} dari {referenceChecks.length} pemeriksaan selesai.{checked.length === referenceChecks.length && ' Karya masih memerlukan persetujuan editorial akhir.'}</p>
      <div className='db-actions'>
        <Button variant='outline' type='button' onClick={() => setChecked([])}>Reset checklist</Button>
        <DistrictLink href='/tools/quality-check'>Buka Quality Check</DistrictLink>
      </div>
    </article>
  </div>
}

const sampleStories = [
  { category: 'Perspektif', title: 'Ketika views menjadi ukuran kebenaran', description: 'Mengapa performa konten tidak selalu berarti mutu informasi.' },
  { category: 'Media Watch', title: 'Jurnalisme dan kreator: bersaing atau saling belajar?', description: 'Membayangkan kerja sama baru antara dua dunia informasi.' },
  { category: 'Explainer', title: 'Sebelum membagikan, apa yang perlu kita periksa?', description: 'Lima pertanyaan sederhana untuk kebiasaan informasi yang lebih sehat.' },
  { category: 'Perspektif', title: 'Apa yang terjadi setelah perhatian kita direbut?', description: 'Sebuah pengantar untuk percakapan beyond attention.' },
]


export function NewstrictPreviews() {
  const [category, setCategory] = useState('')
  const [selected, setSelected] = useState<(typeof sampleStories)[number] | null>(null)
  const categories = [...new Set(sampleStories.map(story => story.category))]

  return <>
    <p>Judul berikut adalah konsep artikel Newstrict.</p>
    <div className='db-actions' role='group' aria-label='Filter pratinjau Newstrict'>
      {['', ...categories].map(item => <Button key={item} type='button' variant={category === item ? 'default' : 'outline'}
        aria-pressed={category === item} onClick={() => setCategory(item)}>{item || 'Semua'}</Button>)}
    </div>
    <ul className='db-public-list'>{sampleStories.filter(story => !category || story.category === category).map(story =>
      <li key={story.title}><button className='db-directory-link' type='button' onClick={() => setSelected(story)}>
        <span>{story.title}<small>{story.category} · Konsep artikel</small></span><ArrowUpRight aria-hidden size={18} />
      </button></li>)}</ul>
    {selected && <DistrictDialog detail={{
      title: selected.title, description: selected.description,
      note: 'Pratinjau struktur artikel dengan penulis, tanggal terbit, sumber, catatan koreksi, dan rekomendasi bacaan. Artikel contoh ini belum diterbitkan.',
    }} onClose={() => setSelected(null)} />}
  </>
}

export function ToolPreviews({ initialRole = '' }: { initialRole?: PathRole | '' }) {
  const [role, setRole] = useState<PathRole | ''>(initialRole)
  const [need, setNeed] = useState('')
  return <HomeTools role={role} need={need} onRole={setRole} onNeed={setNeed} />
}

export function JoinPreview({ title }: { title: string }) {
  const [open, setOpen] = useState(false)
  return <>
    <Button type='button' variant='outline' onClick={() => setOpen(true)}>{title}</Button>
    {open && <DistrictDialog detail={{ title, description: 'Isi simulasi untuk melihat alur bergabung atau berkolaborasi. Formulir ini tidak mengirim data ataupun membuka pendaftaran.', interest: true }} onClose={() => setOpen(false)} />}
  </>
}
