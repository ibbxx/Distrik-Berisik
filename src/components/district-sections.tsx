import { useId, useState, type ReactNode } from 'react'
import { ArrowUpRight, ClipboardCheck, Compass } from 'lucide-react'
import { resolveCmsRoute, visibleEntries } from '@/content/cms'
import { findPath, getPathQuestion, getPathResult, qualityCriteria, sessions } from '@/content/blueprint'
import { useCms, useCopy } from '@/content/cms-context'
import { districtPages, ecosystemPillars, featuredPrograms, legacyIndependence, legacyServices } from '@/content/district'
import AllianceIntake from './alliance-intake'
import { Button } from './ui/button'
import { PeopleContent, VoicesContent } from './district-people'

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
  const copy = useCopy('Ekosistem')
  return <>
    {home && <p className='db-prose'>{copy(districtPages.ecosystem.description)}</p>}
    <div className='db-grid db-copy-grid'>
      {ecosystemPillars.map(pillar => (
        <article key={pillar.title} className='db-copy-card'>
          <h3><a className='db-text-link' href={pillar.path}>{copy(pillar.title)}</a></h3><p>{copy(pillar.description)}</p>
        </article>
      ))}
    </div>
    <div className='db-actions'><DistrictLink href={home ? '#alliance' : '/alliance'}>Explore the Alliance</DistrictLink></div>
  </>
}

export function LegacyContent() {
  const copy = useCopy('LEGACY')
  return <>
    <h2>{copy('Stories have value. Impact takes work.')}</h2>
    <div className='db-grid db-copy-grid'>
      {legacyServices.map(item => (
        <article key={item.title} className='db-copy-card'>
          <h3>{copy(item.title)}</h3><p>{copy(item.description)}</p>
          </article>
      ))}
    </div>
    <p className='db-prose mt-4'>{copy(legacyIndependence)}</p>
    <div className='db-legacy-intake'><AllianceIntake kind='support' topic='Kolaborasi LEGACY' /></div>
  </>
}

export function SessionSections() {
  const copy = useCopy('Discovery Sessions')
  const { snapshot: { contact } } = useCms()
  const typesId = useId()
  const requestId = useId()
  return (
    <div className='db-sessions-layout'>
      <section className='db-sessions-index' aria-labelledby={typesId}>
        <h2 id={typesId}>{copy("Jenis sesi")}</h2>
        <ul>{sessions.map(session => (
          <li key={session.audience}>
            <p className='db-micro'>{copy(session.audience)}</p>
            <h3>{copy(session.title)}</h3>
            <p>{copy(session.description)}</p>
          </li>
        ))}</ul>
      </section>
      <section className='db-sessions-request' aria-labelledby={requestId}>
        <h2 id={requestId}>Hubungi tim</h2>
        <AllianceIntake kind='session' officialUrl={contact.sessionRequestUrl} />
        <div className='db-sessions-guide'>
          <p>Butuh bantuan memilih sesi?</p>
          <a className='db-text-link' href={findPath.path}>{copy(findPath.title)}<ArrowUpRight size={16} aria-hidden /></a>
        </div>
      </section>
    </div>
  )
}

export function FeaturedPrograms({ editorial = false }: { editorial?: boolean }) {
  const { snapshot } = useCms()
  const detailId = useId()
  const [selected, setSelected] = useState('cjdp')
  const published = visibleEntries(snapshot, 'programs')
  const items = featuredPrograms.flatMap(program => {
    const entry = published.find(item => item.slug === program.slug)
    return entry ? [{ ...program, entry }] : []
  })
  const active = items.find(item => item.slug === selected) ?? items[0]

  return <>
    {!editorial && <p className='db-prose'>From first story to the next big chapter. Belajar, bereksperimen, dan berkembang bersama.</p>}
    {active && <div className={editorial ? 'program-frame' : 'db-program-index'}>
      <div className={editorial ? 'program-list' : 'db-program-options'} role='group' aria-label='Pilih program'>
        {items.map(item => <button key={item.slug} type='button' aria-controls={detailId}
          className={editorial ? 'program-option' + (item.slug === active.slug ? ' selected' : '') : undefined}
          aria-pressed={item.slug === active.slug} onClick={() => setSelected(item.slug)}>
          {item.label}{editorial && <ArrowUpRight size={18} aria-hidden />}
        </button>)}
      </div>
      <article id={detailId} className={editorial ? 'program-detail' : 'db-card db-program-feature'} aria-live='polite'>
        <h3>{active.entry.title}</h3><p>{active.entry.description}</p>
        {editorial && <ul className='program-meta'>{active.details.map(detail => <li key={detail}><span>{detail}</span></li>)}</ul>}
        {editorial
          ? <a className='btn light' href={'/programs/' + active.entry.slug}>{active.action}<ArrowUpRight size={16} aria-hidden /></a>
          : <div className='db-actions'><DistrictLink href={'/programs/' + active.entry.slug}>{active.action}</DistrictLink></div>}
      </article>
    </div>}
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

export function HomeTools({ role, need, onRole, onNeed }: {
  role: PathRole | ''; need: string; onRole: (role: PathRole) => void; onNeed: (need: string) => void
}) {
  const copy = useCopy('Quality Check')
  const [checked, setChecked] = useState<string[]>([])
  const pathCopy = useCopy('Find Your Path')
  const { snapshot } = useCms()
  const needs = role ? getPathQuestion(3, role)?.options ?? [] : []
  const result = role && needs.includes(need) ? getPathResult([role, '', '', need]).recommendation : null
  return <div className='db-tool-previews'>
    <article className='db-tool-panel'>
      <header className='db-tool-heading'>
        <h3><Compass aria-hidden size={22} />Find Your Path</h3>
        <p>Pilih peran dan kebutuhanmu untuk menemukan langkah awal yang relevan.</p>
      </header>
      <fieldset className='db-tool-options'>
        <legend>Peran</legend>
        <div className='db-tool-choices' role='group' aria-label='Pilih peran'>
          {pathRoles.map(item => <button key={item.role} type='button' aria-pressed={role === item.role}
            onClick={() => onRole(item.role)}>{item.role}</button>)}
        </div>
      </fieldset>
      {needs.length > 0 && <fieldset className='db-tool-options'>
        <legend>Kebutuhan</legend>
        <div className='db-tool-choices' role='group' aria-label='Pilih kebutuhan'>
          {needs.map(item => <button key={item} type='button' aria-pressed={need === item}
            onClick={() => onNeed(item)}>{pathCopy(item)}</button>)}
        </div>
      </fieldset>}
      <div className='db-tool-result' aria-live='polite'>
        {result ? <><p><strong>{pathCopy(result.title)}</strong></p><p>{pathCopy(result.description)}</p>
          {resolveCmsRoute(snapshot, result.path) && <div className='db-actions'><DistrictLink href={result.path}>{pathCopy(result.label)}</DistrictLink></div>}</> :
          <p>{role ? 'Pilih kebutuhan untuk melihat rekomendasi.' : 'Pilihan peran menentukan opsi kebutuhan berikutnya.'}</p>}
      </div>
      <footer className='db-tool-footer'><DistrictLink href='/tools/find-your-path'>Buka Find Your Path</DistrictLink></footer>
    </article>
    <article className='db-tool-panel'>
      <header className='db-tool-heading'>
        <h3><ClipboardCheck aria-hidden size={22} />Quality Check</h3>
        <p>Checklist sederhana sebelum karya melewati meja editorial.</p>
      </header>
      <div className='db-tool-progress'>
        <p role='status'>{checked.length} dari {qualityCriteria.length} pemeriksaan selesai.{checked.length === qualityCriteria.length && ' Karya masih memerlukan persetujuan editorial akhir.'}</p>
        <progress aria-label='Progres pemeriksaan editorial' value={checked.length} max={qualityCriteria.length} />
      </div>
      <fieldset className='db-tool-checklist'>
        <legend className='sr-only'>Pemeriksaan editorial</legend>
        {qualityCriteria.map(check => <label key={check.title}>
          <input type='checkbox' checked={checked.includes(check.title)} onChange={event => {
            setChecked(event.currentTarget.checked ? [...checked, check.title] : checked.filter(item => item !== check.title))
          }} /><span><strong>{copy(check.title)}</strong><span>{copy(check.description)}</span></span>
        </label>)}
      </fieldset>
      <footer className='db-tool-footer'>
        <Button variant='outline' type='button' onClick={() => setChecked([])}>Reset checklist</Button>
        <DistrictLink href='/tools/quality-check'>Buka Quality Check</DistrictLink>
      </footer>
    </article>
  </div>
}

export function ToolPreviews({ initialRole = '' }: { initialRole?: PathRole | '' }) {
  const [role, setRole] = useState<PathRole | ''>(initialRole)
  const [need, setNeed] = useState('')
  return <HomeTools role={role} need={need} onRole={value => { setRole(value); setNeed('') }} onNeed={setNeed} />
}
