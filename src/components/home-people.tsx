import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useCopy } from '@/content/cms-context'
import { advisorySeats, districtPages, executiveTeam, foundingGroups, foundingSeats, peopleGroups } from '@/content/district'
import '@/styles/home-people.css'

const tabs = [{ id: 'overview', title: 'Overview' }, ...peopleGroups] as const
type PeopleTab = (typeof tabs)[number]['id']

const groupCards = {
  executive: { label: '01 / Delivery', stat: 'Leadership & Operations' },
  advisory: { label: '02 / Guidance', stat: '5–7 Advisors / Proposed' },
  founding: { label: '03 / Community', stat: '24 Founding Seats / Proposed' }
}

const executiveCards = [
  { label: 'Founder & CEO', photo: '', status: 'Open profile', body: 'Founder & CEO Distrik Berisik. Memimpin arah institusi, pengembangan ekosistem creator journalism, serta jembatan antara kreator, jurnalis, dan media.', note: 'Saat foto resmi tersedia, kartu ini dapat menampilkan potret, bio, kota basis, dan tautan profil sosial/profesional.' },
  { label: 'Think / Programs & Research', photo: 'women/22', status: 'Role to be filled', body: 'Fungsi inti untuk CJDP, riset, kurikulum, dan evaluasi dampak.', note: 'Status: role to be filled. Di website final, kartu ini idealnya berisi foto, nama, peran singkat, dan halaman detail.' },
  { label: 'Create / Creative & Digital', photo: 'men/11', status: 'Role to be filled', body: 'Memimpin produk editorial, desain, produksi, dan distribusi digital.', note: 'Status: role to be filled.' },
  { label: 'Connect / Ecosystem & Relations', photo: 'women/15', status: 'Role to be filled', body: 'Mengelola creator relations, aliansi, dan relasi komunitas.', note: 'Status: role to be filled.' },
  { label: 'Grow / Future Function', photo: 'men/36', status: 'Proposed role', body: 'Fungsi tahap berikutnya untuk pendanaan dan kemitraan, dengan batas editorial yang jelas.', note: 'Status: proposed role.' }
]

const advisorPhotos = ['men/45', 'women/48', 'men/18', 'women/20', 'men/14']
const seatRoles = { CR: 'Creator', JR: 'Journalist', NM: 'New Media Builder' }
const seatCategories = { CR: 'creator', JR: 'journalist', NM: 'media' }
const seatPhotoOffsets = { CR: 13, JR: 23, NM: 37 }
const advisoryMandates = [
  'Kursi ini ideal untuk figur senior yang menjaga kualitas, etika, dan kredibilitas.',
  'Fokus pada industri media, kepemimpinan, dan keberlanjutan organisasi.',
  'Membawa perspektif riset, pendidikan, dan perilaku informasi.',
  'Menyumbang wawasan tentang produk digital, algoritma, dan distribusi.',
  'Memperkuat tata kelola, organisasi, dan kolaborasi strategis.'
]

function Portrait({ photo, alt }: { photo: string; alt: string }) {
  return <img className='people-portrait-img' src={`https://randomuser.me/api/portraits/${photo}.jpg`}
    alt={alt} loading='lazy' onError={event => { event.currentTarget.hidden = true }} />
}

function ViewHeading({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return <div className='people-view-head'>
    <div><div className='micro people-kicker'>{label}</div><h3>{title}</h3></div>
    <p>{children}</p>
  </div>
}

export function HomePeople() {
  const peopleCopy = useCopy('Our People')
  const voicesCopy = useCopy('100 Voices')
  const [group, setGroup] = useState<PeopleTab>('overview')
  const [filter, setFilter] = useState<(typeof foundingGroups)[number]['prefix'] | ''>('')
  const [detail, setDetail] = useState<{ title: string; body: ReactNode } | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const groupButtons = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (detail && !dialog.current?.open) dialog.current?.showModal()
  }, [detail])

  function selectTab(index: number) {
    setGroup(tabs[index].id)
    groupButtons.current?.querySelectorAll('button')[index]?.focus({ preventScroll: true })
  }

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = tabs.length - 1
    const destinations: Record<string, number | undefined> = {
      ArrowLeft: index > 0 ? index - 1 : last,
      ArrowRight: index < last ? index + 1 : 0,
      Home: 0,
      End: last
    }
    const next = destinations[event.key]
    if (next === undefined) return
    event.preventDefault()
    selectTab(next)
  }

  return <>
    <section className='people' id='our-people' aria-labelledby='reference-people-title'>
      <div className='wrap'>
        <div className='people-top'>
          <div>
            <div className='micro eyebrow people-kicker'>10 / The People of the District</div>
            <h2 className='display' id='reference-people-title'>The people<br /><em>behind the movement.</em></h2>
          </div>
          <p className='people-intro'>{peopleCopy(districtPages.people.description)}</p>
        </div>

        <div className='people-graph' role='group' aria-label='Tiga kelompok utama di Distrik Berisik'>
          {peopleGroups.map(item => (
            <article className={'people-graph-card' + (item.id === 'executive' ? ' core' : '')} key={item.id}>
              <span className='index'>{groupCards[item.id].label}</span>
              <h3>{item.title}.</h3>
              <p>{item.description}</p>
              <span className='people-stat'>{groupCards[item.id].stat}</span>
            </article>
          ))}
        </div>
        <p className='people-guardrail'>Ketiganya berjalan berdampingan sesuai mandat masing-masing. Executive Team mengelola DB; Council berperan strategis dan komunitas, bukan direksi atau organ hukum PT. Seluruh komposisi selain posisi founder adalah rancangan yang belum diangkat secara resmi.</p>

        <div className='people-tabbar' role='tablist' aria-label='Jelajahi tim dan council' ref={groupButtons}>
          {tabs.map((tab, index) => (
            <button key={tab.id} id={'people-tab-' + tab.id} className={'people-tab' + (tab.id === group ? ' active' : '')}
              type='button' role='tab' aria-selected={tab.id === group} aria-controls={'people-' + tab.id}
              tabIndex={tab.id === group ? 0 : -1} onClick={() => setGroup(tab.id)} onKeyDown={event => moveTab(event, index)}>
              {tab.title}
            </button>
          ))}
        </div>

        <div className='people-view people-overview' id='people-overview' role='tabpanel' aria-labelledby='people-tab-overview' hidden={group !== 'overview'}>
          <ViewHeading label='One mission / Three groups' title='Different roles. Shared purpose.'>
            Klik salah satu kelompok untuk melihat struktur, posisi, kriteria, dan gambaran angkatan perdana.
          </ViewHeading>
          <div className='people-overview-grid'>
            {peopleGroups.map((item, index) => (
              <article className='people-overview-tile' key={item.id}>
                <div className='num'>0{index + 1}</div>
                <h3>{item.title}</h3>
                <p>{item.overview}</p>
                <button type='button' className='people-action' onClick={() => {
                  selectTab(index + 1)
                  groupButtons.current?.scrollIntoView({ block: 'start' })
                }}>{item.action} ↗</button>
              </article>
            ))}
          </div>
        </div>

        <div className='people-view' id='people-executive' role='tabpanel' aria-labelledby='people-tab-executive' hidden={group !== 'executive'}>
          <ViewHeading label='The builders / 01' title='Executive Team.'>
            Fungsi kerja inti DB. Selain posisi Founder &amp; CEO, kartu berikut menggambarkan jabatan yang <strong>direncanakan</strong>, bukan orang yang sudah direkrut.
          </ViewHeading>
          <div className='people-featuregrid'>
            {executiveTeam.map((item, index) => {
              const card = executiveCards[index]
              return (
                <button type='button' className={'people-card' + (card.photo ? '' : ' hero-person')} key={item.title}
                  onClick={() => setDetail({
                    title: card.photo ? item.title : item.title + ' — ' + item.role,
                    body: <><p>{card.body}</p><p className='note'>{card.note}</p></>
                  })}>
                  <span className='people-avatar photo'>
                    {card.photo ? <Portrait photo={card.photo} alt='Potret ilustratif untuk posisi yang belum terisi' /> : 'RF.'}
                    <span className='people-photo-label'>{card.photo ? 'Sample photo' : 'Actual photo pending'}</span>
                  </span>
                  <span className='people-role'>{card.label}</span>
                  <span className='people-name'>{item.title}</span>
                  <span className='people-desc'>{index === 0 ? 'Institutional vision, leadership, creator journalism, and ecosystem development.' : item.description}</span>
                  <span className='people-bottom'><span>{card.status}</span><span>{card.photo ? 'Open ↗' : '↗'}</span></span>
                </button>
              )
            })}
          </div>
          <p className='people-note'>Executive Team menangani pekerjaan operasional. Newstrict dan LEGACY menggunakan mekanisme tata kelola dan penugasan yang terpisah agar kepentingan editorial dan komersial tidak saling mengintervensi.</p>
        </div>

        <div className='people-view' id='people-advisory' role='tabpanel' aria-labelledby='people-tab-advisory' hidden={group !== 'advisory'}>
          <ViewHeading label='Selected experience / 02' title='Advisory Council.'>
            Lapisan penasihat pilihan DB: invitation only, memberi nasihat strategis tanpa kewenangan otomatis atas redaksi atau pengelolaan PT.
          </ViewHeading>
          <div className='people-advisory'>
            {advisorySeats.map((item, index) => (
              <button type='button' className='people-advisor' key={item.title} onClick={() => setDetail({
                title: 'Advisory Council — Seat 0' + (index + 1),
                body: <>
                  <p><strong>{item.title}.</strong> {advisoryMandates[index]}</p>
                  {index === 0 && <p className='note'>Format public card: photo, nama, jabatan utama, dan 1 kalimat kontribusi untuk DB.</p>}
                </>
              })}>
                <span className='portrait photo'>
                  <Portrait photo={advisorPhotos[index]} alt={`Foto ilustratif untuk kursi penasihat ${index + 1}, bukan anggota resmi`} />
                  <span className='people-photo-label'>Illustration</span>
                </span>
                <strong>Seat 0{index + 1} — {item.title}</strong>
                <small>{index === 3 ? 'Produk digital, algoritma, dan masa depan distribusi.' : item.description}</small>
                <span className='advisory-status'>Click to view mandate ↗</span>
              </button>
            ))}
          </div>
          <p className='people-note'>Foto di bagian ini adalah gambar ilustrasi untuk mockup, bukan foto atau identitas anggota resmi.</p>
          <div className='people-ethics'><h3>Curated guidance for the district.</h3><p>Advisory Council menjadi kelompok penasihat pilihan yang membantu menjaga arah dan reputasi institusi. Usulan mandat: 4 pertemuan strategis per tahun, minimal 1 kontribusi bermakna, dan deklarasi konflik kepentingan. Klik tiap kartu untuk melihat fokus kursinya.</p></div>
        </div>

        <div className='people-view' id='people-founding' role='tabpanel' aria-labelledby='people-tab-founding' hidden={group !== 'founding'}>
          <ViewHeading label='The inaugural class / 03' title='Founding Council.'>
            Angkatan pertama Aliansi DB: kreator, jurnalis, dan new media builders. Seluruh kursi di bawah merupakan <strong>slot perencanaan</strong>, bukan daftar anggota terpilih.
          </ViewHeading>
          <div className='people-found-status'>
            <div className='people-found-intro'>
              <span className='micro'>Class of 2027 / Proposed</span>
              <h3>Independent voices.<br />Collective strength.</h3>
              <p>24 perspektif, tiga dunia profesional, satu komitmen untuk informasi yang lebih baik.</p>
            </div>
            <div className='people-found-stats'>
              {foundingGroups.map(item => <div key={item.prefix}><b>{item.count}</b><small>{item.label}</small></div>)}
            </div>
          </div>
          <div className='micro people-kicker'>Explore the 24 proposed seats</div>
          <div className='people-filters' role='group' aria-label='Filter Founding Council'>
            {[{ prefix: '' as const, label: 'All 24' }, ...foundingGroups].map(item => (
              <button type='button' key={item.prefix} className={'people-filter' + (item.prefix === filter ? ' active' : '')}
                aria-pressed={item.prefix === filter} onClick={() => setFilter(item.prefix)}>
                {item.label}{'count' in item && ' · ' + item.count}
              </button>
            ))}
          </div>
          <div className='people-member-grid' aria-live='polite'>
            {foundingSeats.filter(seat => !filter || seat.prefix === filter).map(seat => {
              const number = Number(seat.code.slice(2))
              const photo = (number % 2 ? 'women' : 'men') + '/' + ((number * 7 + seatPhotoOffsets[seat.prefix]) % 90)
              return (
                <button type='button' className={'people-member ' + seatCategories[seat.prefix]} key={seat.code}
                  onClick={() => setDetail({
                    title: seat.code + ' — Founding Council Seat',
                    body: <>
                      <p><strong>{seatRoles[seat.prefix]} seat.</strong> Ini adalah slot perencanaan untuk Founding Council Class of 2027.</p>
                      <p>{seat.focus}</p>
                      <p className='note'>Saat nama anggota sudah final, kartu ini dapat menampilkan foto, bio singkat, peran, kota, dan tautan detail profil.</p>
                    </>
                  })}>
                  <span className='member-photo'><Portrait photo={photo} alt='Potret ilustratif, belum merupakan anggota DB' /></span>
                  <span><span className='member-code'>{seat.code} · {seatRoles[seat.prefix]}</span><span className='member-label'>Seat to be nominated</span></span>
                  <span className='member-open'>Open profile ↗</span>
                </button>
              )
            })}
          </div>
          <p className='people-note'>Semua foto adalah ilustrasi tata letak, bukan foto anggota yang sudah terpilih. Kriteria usulan: karya/kompetensi, komitmen kontribusi, integritas, kemampuan kolaborasi, dan perspektif unik. Target awal 12 bulan dengan evaluasi berkala. Status “Founding” adalah pengakuan angkatan perintis, bukan kepemilikan saham atau jabatan direksi.</p>
        </div>

        <p className='people-note'>Foto di bagian ini adalah gambar ilustrasi untuk mockup, bukan foto atau identitas anggota resmi.</p>
        <div className='people-ethics'>
          <h3>One standard.<br />Public interest first.</h3>
          <p>Setiap Council memiliki mandat tertulis, pengelolaan konflik kepentingan, dan batas kewenangan yang jelas. Ini adalah desain organisasi untuk diskusi; tidak menyatakan bahwa pengangkatan, perekrutan, atau pendaftaran sudah dibuka.</p>
        </div>
      </div>
    </section>

    <section className='voices100' id='founding-voices' aria-labelledby='reference-voices-title'><div className='wrap'>
      <p className='micro eyebrow'>The next chapter / Community vision</p>
      <div className='voices-head'><div><h2 id='reference-voices-title'>Towards<br />100 Voices.</h2><p className='subline'>One district. A hundred voices.<br /><em>One shared commitment.</em></p></div>
        <div><p className='voice-copy'>{voicesCopy(districtPages.voices100.description)}</p><span className='pill'>Target 2027 · Rekrutmen belum dibuka</span></div></div>
      <div className='voice-numbers'><div className='voice-number'><b>24</b><span>Founding Council · kursi usulan</span></div><div className='voice-number'><b>100</b><span>Founding Voices · target komunitas</span></div></div>
      <dl className='voice-seats'>{foundingGroups.map(item => <div key={item.prefix}><dt>{seatRoles[item.prefix]}</dt><dd>{item.count} kursi usulan</dd></div>)}</dl>
      <a className='btn light' href='/100-voices'>Explore the 100 Voices vision</a>
    </div></section>

    <dialog className='reference-people-dialog' ref={dialog} aria-labelledby='reference-profile-title' onClose={() => setDetail(null)}>
      <form method='dialog'><button type='submit' aria-label='Tutup dialog' autoFocus>×</button></form>
      <div className='micro people-kicker'>Distrik Berisik / Preview</div>
      <h2 id='reference-profile-title'>{detail?.title}</h2>
      {detail?.body}
    </dialog>
  </>
}
