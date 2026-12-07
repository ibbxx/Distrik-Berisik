import { useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useCopy } from '@/content/cms-context'
import { districtPages } from '@/content/district'

const groups = [
  { id: 'executive', title: 'Executive Team', label: 'Delivery', description: 'Tim yang menjalankan strategi, program, operasional, dan hubungan ekosistem Distrik Berisik.' },
  { id: 'advisory', title: 'Advisory Council', label: 'Guidance', description: 'Penasihat yang mendukung standar, pengetahuan, dan akses jaringan. Komposisi yang ditampilkan masih berupa rancangan.' },
  { id: 'founding', title: 'Founding Council', label: 'Community', description: '24 kursi perintis yang diusulkan untuk kreator, jurnalis, dan penggerak media independen.' }
] as const

const executive = [
  { title: 'Founder & CEO', text: 'Memimpin arah institusi dan pengembangan ekosistem creator journalism.' },
  { title: 'Programs & Research', text: 'Program, riset, kurikulum, dan evaluasi dampak.' },
  { title: 'Creative & Digital', text: 'Desain, produksi, dan distribusi digital.' },
  { title: 'Ecosystem & Relations', text: 'Relasi kreator, aliansi, dan komunitas.' },
  { title: 'Business Development', text: 'Fungsi yang diusulkan untuk pendanaan dan kemitraan.' }
]
const advisory = [
  { title: 'Journalism & Integrity', text: 'Kualitas, etika, dan kredibilitas editorial.' },
  { title: 'Media & Industry', text: 'Industri media, kepemimpinan, dan keberlanjutan organisasi.' },
  { title: 'Research & Education', text: 'Riset, pendidikan, dan perilaku informasi.' },
  { title: 'Technology & Platforms', text: 'Produk digital, algoritma, dan distribusi.' },
  { title: 'Institutions & Partnerships', text: 'Tata kelola dan kolaborasi strategis.' }
]
const seats = [
  { code: 'CR', title: 'Creator', count: 10, offset: 13, text: 'Penceritaan untuk kepentingan publik dan pengembangan audiens.' },
  { code: 'JR', title: 'Journalist', count: 8, offset: 23, text: 'Peliputan, penyuntingan, verifikasi, dan keterampilan editorial.' },
  { code: 'NM', title: 'New Media Builder', count: 6, offset: 37, text: 'Pengembangan dan pengelolaan media independen.' }
].flatMap(group => Array.from({ length: group.count }, (_, index) => ({
  ...group,
  id: group.code + String(index + 1).padStart(2, '0'),
  photo: `https://randomuser.me/api/portraits/${index % 2 ? 'men' : 'women'}/${((index + 1) * 7 + group.offset) % 90}.jpg`
})))

function SeatPhoto({ src, code }: { src: string; code: string }) {
  return <span className='reference-seat-photo' aria-hidden='true'>
    {code}
    <img className='people-portrait-img' src={src} alt='' loading='lazy' onError={event => { event.currentTarget.hidden = true }} />
  </span>
}

export function HomePeople() {
  const peopleCopy = useCopy('Our People')
  const voicesCopy = useCopy('100 Voices')
  const [group, setGroup] = useState<(typeof groups)[number]['id'] | 'overview'>('overview')
  const [filter, setFilter] = useState('')
  const [detail, setDetail] = useState<{ title: string; text: string } | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const groupButtons = useRef<HTMLDivElement>(null)
  const members = filter ? seats.filter(seat => seat.code === filter) : seats
  const current = groups.find(item => item.id === group)

  function inspect(title: string, text: string) {
    setDetail({ title, text })
    dialog.current?.showModal()
  }

  return <>
    <section className='people' id='our-people' aria-labelledby='reference-people-title'><div className='wrap'>
      <div className='people-top'><div><p className='micro eyebrow people-kicker'>10 / The People of the District</p>
        <h2 className='display' id='reference-people-title'>The people<br /><em>behind the movement.</em></h2></div>
        <p className='people-intro'>{peopleCopy(districtPages.people.description)}</p></div>
      <div className='people-graph'>{groups.map(item => <article className={'people-graph-card' + (item.id === 'executive' ? ' core' : '')} key={item.id}>
        <span className='index'>{item.label}</span><h3>{item.title}.</h3><p>{item.description}</p>
      </article>)}</div>
      <p className='people-guardrail'>Executive Team mengelola Distrik Berisik. Council berperan strategis dan komunitas. Susunan yang direncanakan belum diangkat secara resmi.</p>
      <div className='people-tabbar' role='group' aria-label='Jelajahi tim dan council' ref={groupButtons}>
        <button type='button' className={'people-tab' + (!current ? ' active' : '')} aria-pressed={!current} aria-controls='reference-people-panel' onClick={() => setGroup('overview')}>Overview</button>
        {groups.map(item => <button className={'people-tab' + (item.id === group ? ' active' : '')} type='button' key={item.id}
          aria-pressed={item.id === group} aria-controls='reference-people-panel' onClick={() => setGroup(item.id)}>{item.title}</button>)}
      </div>
      <div className='people-view' id='reference-people-panel'>
        <div className='people-view-head'><h3>{current?.title ?? 'Different roles. Shared purpose.'}</h3>{current && <p>{current.description}</p>}</div>
        {!current && <div className='people-overview-grid'>{groups.map(item => <article className='people-overview-tile' key={item.id}><h4>{item.title}</h4><p>{item.description}</p>
          <button className='people-mini-link' type='button' onClick={() => {
            setGroup(item.id)
            groupButtons.current?.querySelectorAll('button')[groups.indexOf(item) + 1]?.focus()
          }}>Lihat struktur <ArrowUpRight size={15} aria-hidden /></button>
        </article>)}</div>}
        {(group === 'executive' || group === 'advisory') && <div className='people-overview-grid'>{(group === 'executive' ? executive : advisory).map(item =>
          <article className='people-overview-tile' key={item.title}><h4>{item.title}</h4><p>{item.text}</p></article>)}</div>}
        {group === 'founding' && <>
          <div className='people-filters' role='group' aria-label='Filter kursi Founding Council'>
            {[{ code: '', label: 'All 24' }, { code: 'CR', label: 'Creators' }, { code: 'JR', label: 'Journalists' }, { code: 'NM', label: 'New Media Builders' }].map(item => <button type='button' key={item.code}
              className={'people-filter' + (item.code === filter ? ' active' : '')} aria-pressed={item.code === filter} onClick={() => setFilter(item.code)}>{item.label}</button>)}
          </div>
          <div className='people-member-grid'>{members.map(seat => <button type='button' className='people-member' key={seat.id}
            onClick={() => inspect(seat.id + ' — ' + seat.title, seat.text + ' Ini adalah kursi usulan yang belum diisi.')}>
            <span className='member-photo'><SeatPhoto src={seat.photo} code={seat.id} /></span>
            <span><span className='member-code'>{seat.id} · {seat.title}</span><span className='member-label'>Kursi usulan</span></span>
          </button>)}</div>
          <p className='people-note'>Potret hanya ilustrasi, bukan anggota yang telah dipilih.</p>
        </>}
      </div>
      <div className='people-ethics'><h3>One standard.<br />Public interest first.</h3><p>Setiap kelompok berkontribusi sesuai mandatnya, dengan batas yang jelas antara kerja editorial dan kepentingan komersial.</p></div>
    </div></section>

    <section className='voices100' id='founding-voices' aria-labelledby='reference-voices-title'><div className='wrap'>
      <p className='micro eyebrow'>The next chapter / Community vision</p>
      <div className='voices-head'><div><h2 id='reference-voices-title'>Towards<br />100 Voices.</h2><p className='subline'>One district. A hundred voices.<br /><em>One shared commitment.</em></p></div>
        <div><p className='voice-copy'>{voicesCopy(districtPages.voices100.description)}</p><span className='pill'>Target 2027 · Rekrutmen belum dibuka</span></div></div>
      <div className='voice-numbers'><div className='voice-number'><b>24</b><span>Founding Council · kursi usulan</span></div><div className='voice-number'><b>100</b><span>Founding Voices · target komunitas</span></div></div>
      <div className='voice-gallery' aria-label='Potret ilustratif visi 100 Voices'>
        {seats.map(seat => <button className='voice-img' type='button' key={seat.id} aria-label={'Baca visi 100 Voices · ' + seat.id}
          onClick={() => inspect('Towards 100 Voices', '24 kursi Founding Council merupakan rencana penggerak awal. Target 100 suara akan dikembangkan bertahap. Potret ini bersifat ilustratif.')}>
          <SeatPhoto src={seat.photo} code={seat.id} />
        </button>)}
      </div>
      <p className='voice-caption'>Foto adalah ilustrasi visual, bukan identitas anggota atau pengumuman penerimaan.</p>
      <a className='btn light' href='/100-voices'>Explore the 100 Voices vision <ArrowUpRight size={16} aria-hidden /></a>
    </div></section>

    <dialog className='reference-people-dialog' ref={dialog} aria-labelledby='reference-profile-title'>
      <form method='dialog'><button type='submit' autoFocus>Tutup</button></form>
      <h2 id='reference-profile-title'>{detail?.title}</h2><p>{detail?.text}</p>
    </dialog>
  </>
}
