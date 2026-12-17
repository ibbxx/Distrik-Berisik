import { EditableCopy } from '@/components/editable-copy'
import { lazy, Suspense, useId, useState } from 'react'
import { ArrowUpRight, ClipboardCheck, Compass } from 'lucide-react'
import { resolveCmsRoute } from '@/content/cms'
import { findPath, getPathQuestion, getPathResult, sessions } from '@/content/blueprint'
import { useCms, useCopy } from '@/content/cms-context'
import { districtPages } from '@/content/district'
import { ListControls, ListText, useSiteList } from './editable-list'
import { Button } from './ui/button'
import { DistrictLink } from './district-link'

const AllianceIntake = lazy(() => import('./alliance-intake'))

export function EcosystemContent({ home = false }: { home?: boolean }) {
  const copy = useCopy('Ekosistem')
  const pillars = useSiteList('pillars')
  return <>
    {home && <p className='db-prose'><EditableCopy group="Ekosistem" initial={districtPages.ecosystem.description}>{copy(districtPages.ecosystem.description)}</EditableCopy></p>}
    <div className='db-grid db-copy-grid'>
      {pillars.map(pillar => (
        <article key={pillar.id} className='db-copy-card'>
          <h3>{pillar.href ? <a className='db-text-link' href={pillar.href}><ListText list='pillars' item={pillar} /></a> : <ListText list='pillars' item={pillar} />}</h3><p><ListText list='pillars' item={pillar} field='description' /></p>
        </article>
      ))}
    </div>
    <ListControls list='pillars' />
    <div className='db-actions'><DistrictLink href={home ? '#alliance' : '/alliance'}><EditableCopy group="Ekosistem" initial="Explore the Alliance">{"Explore the Alliance"}</EditableCopy></DistrictLink></div>
  </>
}

export function SessionSections() {
  const copy = useCopy('Discovery Sessions')
  const typesId = useId()
  const requestId = useId()
  return (
    <div className='db-sessions-layout'>
      <section className='db-sessions-index' aria-labelledby={typesId}>
        <h2 id={typesId}><EditableCopy group="Discovery Sessions" initial={"Jenis sesi"}>{copy("Jenis sesi")}</EditableCopy></h2>
        <ul>{sessions.map(session => (
          <li key={session.audience}>
            <p className='db-micro'><EditableCopy group="Discovery Sessions" initial={session.audience}>{copy(session.audience)}</EditableCopy></p>
            <h3><EditableCopy group="Discovery Sessions" initial={session.title}>{copy(session.title)}</EditableCopy></h3>
            <p><EditableCopy group="Discovery Sessions" initial={session.description}>{copy(session.description)}</EditableCopy></p>
          </li>
        ))}</ul>
      </section>
      <section className='db-sessions-request' aria-labelledby={requestId}>
        <h2 id={requestId}><EditableCopy group="Discovery Sessions" initial="Hubungi tim">{"Hubungi tim"}</EditableCopy></h2>
        <Suspense fallback={null}><AllianceIntake kind='session' /></Suspense>
        <div className='db-sessions-guide'>
          <p><EditableCopy group="Discovery Sessions" initial="Butuh bantuan memilih sesi?">{"Butuh bantuan memilih sesi?"}</EditableCopy></p>
          <a className='db-text-link' href={findPath.path}><EditableCopy group="Discovery Sessions" initial={findPath.title}>{copy(findPath.title)}</EditableCopy><ArrowUpRight size={16} aria-hidden /></a>
        </div>
      </section>
    </div>
  )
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
  const [checked, setChecked] = useState<string[]>([])
  const criteria = useSiteList('quality')
  const tools = useSiteList('tools')
  const checkedCount = criteria.filter(item => checked.includes(item.id)).length
  const pathCopy = useCopy('Find Your Path')
  const { snapshot } = useCms()
  const needs = role ? getPathQuestion(3, role)?.options ?? [] : []
  const result = role && needs.includes(need) ? getPathResult([role, '', '', need]).recommendation : null
  return <><ListControls list='tools' /><div className='db-tool-previews'>
    <article className='db-tool-panel'>
      <header className='db-tool-heading'>
        <h3><Compass aria-hidden size={22} /><EditableCopy group="Quality Check" initial="Find Your Path">{"Find Your Path"}</EditableCopy></h3>
        <p><EditableCopy group="Quality Check" initial="Pilih peran dan kebutuhanmu untuk menemukan langkah awal yang relevan.">{"Pilih peran dan kebutuhanmu untuk menemukan langkah awal yang relevan."}</EditableCopy></p>
      </header>
      <fieldset className='db-tool-options'>
        <legend><EditableCopy group="Quality Check" initial="Peran">{"Peran"}</EditableCopy></legend>
        <div className='db-tool-choices' role='group' aria-label='Pilih peran'>
          {pathRoles.map(item => <button key={item.role} type='button' aria-pressed={role === item.role}
            onClick={() => onRole(item.role)}>{item.role}</button>)}
        </div>
      </fieldset>
      {needs.length > 0 && <fieldset className='db-tool-options'>
        <legend><EditableCopy group="Quality Check" initial="Kebutuhan">{"Kebutuhan"}</EditableCopy></legend>
        <div className='db-tool-choices' role='group' aria-label='Pilih kebutuhan'>
          {needs.map(item => <button key={item} type='button' aria-pressed={need === item}
            onClick={() => onNeed(item)}><EditableCopy group="Find Your Path" initial={item}>{pathCopy(item)}</EditableCopy></button>)}
        </div>
      </fieldset>}
      <div className='db-tool-result' aria-live='polite'>
        {result ? <><p className='db-muted'><EditableCopy group='Find Your Path' initial='Saran awal' /> · {pathCopy(role)} · {pathCopy(need)}</p><p><strong><EditableCopy group="Find Your Path" initial={result.title}>{pathCopy(result.title)}</EditableCopy></strong></p><p><EditableCopy group="Find Your Path" initial={result.description}>{pathCopy(result.description)}</EditableCopy></p>
          {resolveCmsRoute(snapshot, result.path) && <div className='db-actions'><DistrictLink href={result.path}><EditableCopy group="Find Your Path" initial={result.label}>{pathCopy(result.label)}</EditableCopy></DistrictLink></div>}</> :
          <p>{role ? 'Pilih kebutuhan untuk melihat rekomendasi.' : 'Pilihan peran menentukan opsi kebutuhan berikutnya.'}</p>}
      </div>
      <footer className='db-tool-footer'><DistrictLink href='/tools/find-your-path'><EditableCopy group='Find Your Path' initial='Buat rencana lengkap di Find Your Path' /></DistrictLink></footer>
    </article>
    <article className='db-tool-panel'>
      <header className='db-tool-heading'>
        <h3><ClipboardCheck aria-hidden size={22} /><EditableCopy group="Quality Check" initial="Quality Check">{"Quality Check"}</EditableCopy></h3>
        <p><EditableCopy group="Quality Check" initial="Checklist sederhana sebelum karya melewati meja editorial.">{"Checklist sederhana sebelum karya melewati meja editorial."}</EditableCopy></p>
      </header>
      <div className='db-tool-progress'>
        <p role='status'>{checkedCount}<EditableCopy group="Quality Check" initial=" dari ">{" dari "}</EditableCopy>{criteria.length}<EditableCopy group="Quality Check" initial=" pemeriksaan selesai.">{" pemeriksaan selesai."}</EditableCopy>{criteria.length > 0 && checkedCount === criteria.length && ' Karya masih memerlukan persetujuan editorial akhir.'}</p>
        {criteria.length > 0 && <progress aria-label='Progres pemeriksaan editorial' value={checkedCount} max={criteria.length} />}
      </div>
      <fieldset className='db-tool-checklist'>
        <legend className='sr-only'><EditableCopy group="Quality Check" initial="Pemeriksaan editorial">{"Pemeriksaan editorial"}</EditableCopy></legend>
        {criteria.map(check => <label key={check.id}>
          <input type='checkbox' checked={checked.includes(check.id)} onChange={event => {
            setChecked(event.currentTarget.checked ? [...checked, check.id] : checked.filter(item => item !== check.id))
          }} /><span><strong><ListText list='quality' item={check} /></strong><span><ListText list='quality' item={check} field='description' /></span></span>
        </label>)}
      </fieldset>
      <ListControls list='quality' />
      <footer className='db-tool-footer'>
        <Button variant='outline' type='button' onClick={() => setChecked([])}><EditableCopy group="Quality Check" initial="Reset checklist">{"Reset checklist"}</EditableCopy></Button>
        <DistrictLink href='/tools/quality-check'><EditableCopy group="Quality Check" initial="Buka Quality Check">{"Buka Quality Check"}</EditableCopy></DistrictLink>
      </footer>
    </article>
    {tools.map(tool => <article className='db-tool-panel' key={tool.id}>
      <header className='db-tool-heading'>
        <h3><ListText list='tools' item={tool} /></h3>
        <p><ListText list='tools' item={tool} field='description' /></p>
      </header>
      {tool.href && <footer className='db-tool-footer'><DistrictLink href={tool.href}><ListText list='tools' item={tool} field='action' /></DistrictLink></footer>}
    </article>)}
  </div></>
}

export function ToolPreviews({ initialRole = '' }: { initialRole?: PathRole | '' }) {
  const [role, setRole] = useState<PathRole | ''>(initialRole)
  const [need, setNeed] = useState('')
  return <HomeTools role={role} need={need} onRole={value => { setRole(value); setNeed('') }} onNeed={setNeed} />
}
