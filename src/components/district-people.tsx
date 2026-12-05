import { useEffect, useId, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { advisorySeats, districtPages, executiveTeam, foundingGroups, foundingSeats, peopleGroups } from '@/content/district'

type Detail = { title: string; description: string; note?: string; interest?: boolean }
type PeopleTab = 'overview' | (typeof peopleGroups)[number]['id']
const tabs = [{ id: 'overview', title: 'Overview' }, ...peopleGroups] as const

export function DistrictDialog({ detail, onClose }: { detail: Detail; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [confirmed, setConfirmed] = useState(false)
  useEffect(() => { dialog.current?.showModal() }, [])

  return (
    <dialog ref={dialog} aria-labelledby={titleId} onClose={onClose}
      className='m-auto max-h-[calc(100%-2rem)] w-[min(36rem,calc(100%-2rem))] overflow-auto rounded-md border border-border bg-background p-6 text-foreground backdrop:bg-[var(--focus-veil)]'>
      <Button type='button' variant='ghost' size='icon' className='float-right' aria-label='Tutup dialog' onClick={() => dialog.current?.close()}>×</Button>
      <h2 id={titleId} className='mb-3 pr-10 text-2xl'>{detail.title}</h2>
      <p>{detail.description}</p>
      {detail.note && <p className='db-muted mt-3'>{detail.note}</p>}
      {detail.interest && (confirmed ? <p role='status' className='mt-4'>Simulasi berhasil. Data tidak dikirim dan tidak ada permohonan yang dibuat.</p> : (
        <form className='db-form mt-4' onSubmit={event => { event.preventDefault(); setConfirmed(true) }}>
          <label className='db-field'>Nama<Input autoComplete='name' required maxLength={100} /></label>
          <label className='db-field'>Email<Input type='email' autoComplete='email' required maxLength={160} /></label>
          <label className='db-field'>Tujuan / kebutuhan<textarea rows={4} required maxLength={700} /></label>
          <label className='flex items-start gap-2'><input className='mt-1' type='checkbox' required /> Saya mengerti ini hanya simulasi lokal.</label>
          <Button type='submit'>Lihat simulasi konfirmasi</Button>
        </form>
      ))}
    </dialog>
  )
}

export function PeopleContent() {
  const id = useId()
  const [tab, setTab] = useState<PeopleTab>('overview')
  const [filter, setFilter] = useState<'all' | (typeof foundingGroups)[number]['prefix']>('all')
  const [detail, setDetail] = useState<Detail | null>(null)
  const seats = foundingSeats.filter(seat => filter === 'all' || seat.prefix === filter)

  function selectTab(next: PeopleTab) {
    setTab(next)
    document.getElementById(id + '-' + next)?.focus()
  }

  return (
    <>
      <div className='db-grid mb-4'>
        {peopleGroups.map(group => <article className='db-card' key={group.id}><h3>{group.title}</h3><p>{group.description}</p></article>)}
      </div>
      <p className='db-prose'>Executive Team mengelola DB. Council memberi arahan strategis dan membangun komunitas sesuai mandat, tanpa kewenangan direksi atau organ hukum PT. Selain posisi founder, komposisi di bawah masih berupa rancangan.</p>

      <div className='db-actions my-5' role='tablist' aria-label='Jelajahi tim dan council' onKeyDown={event => {
        const index = tabs.findIndex(item => item.id === tab)
        const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length
          : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length
          : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : undefined
        if (next === undefined) return
        event.preventDefault()
        selectTab(tabs[next].id)
      }}>
        {tabs.map(item => <Button key={item.id} type='button' role='tab' id={id + '-' + item.id}
          aria-selected={tab === item.id} aria-controls={id + '-panel-' + item.id}
          tabIndex={tab === item.id ? 0 : -1} variant={tab === item.id ? 'default' : 'outline'}
          onClick={() => setTab(item.id)}>{item.title}</Button>)}
      </div>

      <div id={id + '-panel-overview'} role='tabpanel' aria-labelledby={id + '-overview'} hidden={tab !== 'overview'}>
        <h3 className='mb-3'>Different roles. Shared purpose.</h3>
        <div className='db-grid'>
          {peopleGroups.map(group => (
            <article className='db-card' key={group.id}>
              <h4>{group.title}</h4><p>{group.overview}</p>
              <Button type='button' variant='outline' onClick={() => selectTab(group.id)}>{group.action}<ArrowUpRight aria-hidden /></Button>
            </article>
          ))}
        </div>
      </div>
      <div id={id + '-panel-executive'} role='tabpanel' aria-labelledby={id + '-executive'} hidden={tab !== 'executive'}>
        <p className='db-prose mb-4'>Selain Founder & CEO, daftar ini berisi posisi yang direncanakan.</p>
        <div className='db-grid'>
          {executiveTeam.map(person => (
            <article key={person.title} className='db-card'>
              <p className='db-kicker'>{person.role}</p><h3>{person.title}</h3><p>{person.description}</p>
              <Button type='button' variant='outline' onClick={() => setDetail({ ...person, note: person.role })}>Lihat profil<ArrowUpRight aria-hidden /></Button>
            </article>
          ))}
        </div>
        <p className='db-prose mt-4'>Newstrict dan LEGACY menggunakan tata kelola serta penugasan yang terpisah agar kepentingan editorial dan komersial tidak saling mengintervensi.</p>
      </div>
      <div id={id + '-panel-advisory'} role='tabpanel' aria-labelledby={id + '-advisory'} hidden={tab !== 'advisory'}>
        <p className='db-prose mb-4'>5–7 figur pilihan melalui undangan. Usulan mandat mencakup empat pertemuan strategis per tahun, minimal satu kontribusi bermakna, dan deklarasi konflik kepentingan.</p>
        <div className='db-grid'>
          {advisorySeats.map((seat, index) => (
            <article key={seat.title} className='db-card'>
              <p className='db-kicker'>Kursi {index + 1}</p><h3>{seat.title}</h3><p>{seat.description}</p>
              <Button type='button' variant='outline' onClick={() => setDetail({ ...seat, note: 'Kursi penasihat yang diusulkan.' })}>Lihat mandat<ArrowUpRight aria-hidden /></Button>
            </article>
          ))}
        </div>
      </div>
      <div id={id + '-panel-founding'} role='tabpanel' aria-labelledby={id + '-founding'} hidden={tab !== 'founding'}>
        <h3>Class of 2027 · Usulan</h3>
        <p className='db-prose'>24 perspektif, tiga dunia profesional, satu komitmen untuk informasi yang lebih baik. Seluruh kursi merupakan slot perencanaan.</p>
        <div className='db-actions my-4' role='group' aria-label='Filter Founding Council'>
          <Button type='button' variant={filter === 'all' ? 'default' : 'outline'} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All {foundingSeats.length}</Button>
          {foundingGroups.map(group => (
            <Button key={group.prefix} type='button' variant={filter === group.prefix ? 'default' : 'outline'}
              aria-pressed={filter === group.prefix} onClick={() => setFilter(group.prefix)}>{group.label} · {group.count}</Button>
          ))}
        </div>
        <p className='db-muted mb-3' role='status'>{seats.length} kursi ditampilkan.</p>
        <ul className='db-grid'>
          {seats.map(seat => <li key={seat.code}><Button type='button' variant='outline' onClick={() => setDetail({
            title: seat.code + ' — ' + seat.role, description: seat.focus,
            note: 'Slot perencanaan Founding Council Class of 2027. Belum ada anggota yang diumumkan untuk kursi ini.',
          })}>{seat.code} · {seat.role}<ArrowUpRight aria-hidden /></Button></li>)}
        </ul>
        <p className='db-prose mt-4'>Kriteria usulan: karya dan kompetensi, komitmen kontribusi, integritas, kemampuan kolaborasi, dan perspektif unik. Target awal 12 bulan dengan evaluasi berkala. Status Founding mengakui angkatan perintis tanpa memberi saham atau jabatan direksi.</p>
      </div>

      <h3 className='mt-6'>One standard. Public interest first.</h3>
      <p className='db-prose'>Setiap Council memiliki mandat tertulis, pengelolaan konflik kepentingan, dan batas kewenangan yang jelas. Pengangkatan, perekrutan, dan pendaftaran belum dibuka.</p>
      {detail && <DistrictDialog detail={detail} onClose={() => setDetail(null)} />}
    </>
  )
}

const voicesDetail = {
  title: '100 Voices — Founding Members',
  description: '24 kursi Founding Council menjadi rencana penggerak awal. Jaringan founding members yang lebih luas akan dikembangkan bertahap dengan seleksi, mandat, dan kontribusi nyata.',
  note: 'Target 2027 bersifat aspiratif. Belum ada keanggotaan atau undangan yang diumumkan.',
}

export function VoicesContent({ home = false }: { home?: boolean }) {
  const [detail, setDetail] = useState<Detail | null>(null)
  return (
    <>
      {home && <p className='db-prose'>{districtPages.voices100.description}</p>}
      <p className='db-kicker'>Target 2027 · Belum direkrut</p>
      <div className='db-grid my-4'>
        <article className='db-card'><h3>24</h3><p>Usulan kursi Founding Council</p></article>
        <article className='db-card'><h3>100</h3><p>Target aspiratif founding voices</p></article>
      </div>
      <p className='db-prose mb-3'>One district. A hundred voices. One shared commitment.</p>
      <ul className='flex list-none flex-wrap gap-2' aria-label='Jelajahi konsep 100 Voices'>
        {Array.from({ length: 30 }, (_, index) => {
          const seat = foundingSeats[index]
          return <li key={index}><Button type='button' size='icon' variant='outline'
            aria-label={seat ? 'Jelajahi ' + seat.code : 'Jelajahi slot suara ' + (index + 1)}
            onClick={() => setDetail(voicesDetail)}>{seat ? index + 1 : '+'}</Button></li>
        })}
      </ul>
      <div className='db-actions'>
        <Button type='button' onClick={() => setDetail(voicesDetail)}>Explore the 100 Voices vision<ArrowUpRight aria-hidden /></Button>
        <Button asChild variant='outline'><a href={home ? '#people' : '/people'}>Our People<ArrowUpRight aria-hidden /></a></Button>
      </div>
      {detail && <DistrictDialog detail={detail} onClose={() => setDetail(null)} />}
    </>
  )
}
