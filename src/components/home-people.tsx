import { EditableCopy } from '@/components/editable-copy'
import { VisualEditing } from '@/content/visual-editing'
import { useContext, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { photoPlacement, useCms, useCopy } from '@/content/cms-context'
import { districtPages, foundingGroups, foundingSeats, peopleGroups, groupCards, seatRoles, seatCategories } from '@/content/district'
import { ListControls, ListText, useSiteList } from './editable-list'
import '@/styles/home-people.css'
import '@/styles/reference-home.css'

const tabs = [{ id: 'overview', title: 'Overview' }, ...peopleGroups] as const
type PeopleTab = (typeof tabs)[number]['id']


function Portrait({ photo, alt }: { photo: string; alt: string }) {
  const { snapshot, images } = useCms()
  const editing = useContext(VisualEditing)
  const image = photoPlacement(snapshot.photos['people-' + photo.replace('/', '-')], images)
  if (!image) return editing ? <span className='visual-empty-photo' data-photo-slot={'people-' + photo.replace('/', '-')}>Tambah foto</span> : null
  return <img key={image.src} data-photo-slot={'people-' + photo.replace('/', '-')} className='people-portrait-img' src={image.src} srcSet={image.srcSet} sizes='192px'
    alt={image.alt || alt} style={{ objectPosition: image.focalPoint?.map(point => point + '%').join(' ') }} loading='lazy' decoding='async' onError={event => { event.currentTarget.hidden = true }} />
}

function ViewHeading({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return <div className='people-view-head'>
    <div><div className='micro people-kicker'><EditableCopy group='Our People' initial={label} /></div><h3><EditableCopy group='Our People' initial={title} /></h3></div>
    <p>{children}</p>
  </div>
}

export function VoicesOverview({ home = false }: { home?: boolean }) {
  const voicesCopy = useCopy('100 Voices')
  return <section className='voices100' id='founding-voices' aria-labelledby='reference-voices-title'><div className='wrap'>
      <p className='micro eyebrow'><EditableCopy group="Our People" initial="The next chapter / Community vision">{"The next chapter / Community vision"}</EditableCopy></p>
      <div className='voices-head'><div><h2 id='reference-voices-title'><EditableCopy group="Our People" initial="Towards">{"Towards"}</EditableCopy><br /><EditableCopy group="Our People" initial="100 Voices.">{"100 Voices."}</EditableCopy></h2><p className='subline'><EditableCopy group="Our People" initial="One district. A hundred voices.">{"One district. A hundred voices."}</EditableCopy><br /><em><EditableCopy group="Our People" initial="One shared commitment.">{"One shared commitment."}</EditableCopy></em></p></div>
        <div><p className='voice-copy'><EditableCopy group="100 Voices" initial={'Dari angkatan perintis lintas profesi menuju 100 suara yang berkomitmen pada informasi lebih baik. Founding Council adalah inti penggerak; Founding Members memperluas jaringan serta dampaknya.'}>{voicesCopy('Dari angkatan perintis lintas profesi menuju 100 suara yang berkomitmen pada informasi lebih baik. Founding Council adalah inti penggerak; Founding Members memperluas jaringan serta dampaknya.')}</EditableCopy></p><span className='pill'><EditableCopy group="Our People" initial="Target 2027 · Rekrutmen belum dibuka">{"Target 2027 · Rekrutmen belum dibuka"}</EditableCopy></span></div></div>
      <div className='voice-numbers'><div className='voice-number'><b>24</b><span><EditableCopy group="Our People" initial="Founding Council · kursi usulan">{"Founding Council · kursi usulan"}</EditableCopy></span></div><div className='voice-number'><b>100</b><span><EditableCopy group="Our People" initial="Founding Voices · target komunitas">{"Founding Voices · target komunitas"}</EditableCopy></span></div></div>
      <dl className='voice-seats'>{foundingGroups.map(item => <div key={item.prefix}><dt>{seatRoles[item.prefix]}</dt><dd>{item.count}<EditableCopy group="Our People" initial=" kursi usulan">{" kursi usulan"}</EditableCopy></dd></div>)}</dl>
      {home ? <a className='btn light' href='/100-voices'><EditableCopy group="Our People" initial="Explore the 100 Voices vision">{"Explore the 100 Voices vision"}</EditableCopy></a> : <a className="btn light" href="/alliance"><EditableCopy group="Our People" initial="Kenali Alliance" /></a>}
    </div></section>
}

export function HomePeople({ home = false }: { home?: boolean }) {
  const peopleCopy = useCopy('Our People')
  const executives = useSiteList('executive')
  const advisors = useSiteList('advisory')
  const [group, setGroup] = useState<PeopleTab>('overview')
  const [filter, setFilter] = useState<(typeof foundingGroups)[number]['prefix'] | ''>('')
  const [detail, setDetail] = useState<{ title: string; photo: string; body: ReactNode } | null>(null)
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
            <div className='micro eyebrow people-kicker'><EditableCopy group="Our People" initial="10 / The People of the District">{"10 / The People of the District"}</EditableCopy></div>
            <h2 className='display' id='reference-people-title'><EditableCopy group="Our People" initial="The people">{"The people"}</EditableCopy><br /><em><EditableCopy group="Our People" initial="behind the movement.">{"behind the movement."}</EditableCopy></em></h2>
          </div>
          <p className='people-intro'><EditableCopy group="Our People" initial={districtPages.people.description}>{peopleCopy(districtPages.people.description)}</EditableCopy></p>
        </div>

        <div className='people-graph' role='group' aria-label='Tiga kelompok utama di Distrik Berisik'>
          {peopleGroups.map(item => (
            <article className={'people-graph-card' + (item.id === 'executive' ? ' core' : '')} key={item.id}>
              <span className='index'><EditableCopy group="Our People" initial={groupCards[item.id].label} /></span>
              <h3><EditableCopy group="Our People" initial={item.title} />.</h3>
              <p><EditableCopy group="Our People" initial={item.description} /></p>
              <span className='people-stat'><EditableCopy group="Our People" initial={groupCards[item.id].stat} /></span>
            </article>
          ))}
        </div>
        <p className='people-guardrail'><EditableCopy group="Our People" initial="Ketiganya berjalan berdampingan sesuai mandat masing-masing. Executive Team mengelola DB; Council berperan strategis dan komunitas, bukan direksi atau organ hukum PT. Seluruh komposisi selain posisi founder adalah rancangan yang belum diangkat secara resmi.">{"Ketiganya berjalan berdampingan sesuai mandat masing-masing. Executive Team mengelola DB; Council berperan strategis dan komunitas, bukan direksi atau organ hukum PT. Seluruh komposisi selain posisi founder adalah rancangan yang belum diangkat secara resmi."}</EditableCopy></p>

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
          <ViewHeading label='One mission / Three groups' title='Different roles. Shared purpose.'><EditableCopy group="Our People" initial="Klik salah satu kelompok untuk melihat struktur, posisi, kriteria, dan gambaran angkatan perdana.">{"Klik salah satu kelompok untuk melihat struktur, posisi, kriteria, dan gambaran angkatan perdana."}</EditableCopy></ViewHeading>
          <div className='people-overview-grid'>
            {peopleGroups.map((item, index) => (
              <article className='people-overview-tile' key={item.id}>
                <div className='num'>0{index + 1}</div>
                <h3><EditableCopy group="Our People" initial={item.title} /></h3>
                <p><EditableCopy group="Our People" initial={item.overview} /></p>
                <button type='button' className='people-action' onClick={() => {
                  selectTab(index + 1)
                  groupButtons.current?.scrollIntoView({ block: 'start' })
                }}><EditableCopy group="Our People" initial={item.action} /> ↗</button>
              </article>
            ))}
          </div>
        </div>

        <div className='people-view' id='people-executive' role='tabpanel' aria-labelledby='people-tab-executive' hidden={group !== 'executive'}>
          <ViewHeading label='The builders / 01' title='Executive Team.'><EditableCopy group="Our People" initial="Fungsi kerja inti DB. Selain posisi Founder & CEO, kartu berikut menggambarkan jabatan yang ">{"Fungsi kerja inti DB. Selain posisi Founder & CEO, kartu berikut menggambarkan jabatan yang "}</EditableCopy><strong><EditableCopy group="Our People" initial="direncanakan">{"direncanakan"}</EditableCopy></strong><EditableCopy group="Our People" initial=", bukan orang yang sudah direkrut.">{", bukan orang yang sudah direkrut."}</EditableCopy></ViewHeading>
          <ListControls list='executive' />
          <div className='people-featuregrid'>
            {executives.map(item => (
              <button type='button' className={'people-card' + (item.id === 'executive-0' ? ' hero-person' : '')} key={item.id}
                onClick={() => setDetail({
                  title: item.title, photo: item.id,
                  body: <>{item.detail && <p>{item.detail}</p>}{item.note && <p className='note'>{item.note}</p>}</>
                })}>
                <span className='people-avatar photo'><Portrait photo={item.id} alt={item.title} /></span>
                <span className='people-role'><ListText list='executive' item={item} field='role' /></span>
                <span className='people-name'><ListText list='executive' item={item} /></span>
                <span className='people-desc'><ListText list='executive' item={item} field='description' /></span>
                <span className='people-bottom'><span><ListText list='executive' item={item} field='status' /></span><span>{item.id === 'executive-0' ? '↗' : 'Open ↗'}</span></span>
              </button>
            ))}
          </div>
          <p className='people-note'><EditableCopy group="Our People" initial="Executive Team menangani pekerjaan operasional. Newstrict dan LEGACY menggunakan mekanisme tata kelola dan penugasan yang terpisah agar kepentingan editorial dan komersial tidak saling mengintervensi.">{"Executive Team menangani pekerjaan operasional. Newstrict dan LEGACY menggunakan mekanisme tata kelola dan penugasan yang terpisah agar kepentingan editorial dan komersial tidak saling mengintervensi."}</EditableCopy></p>
        </div>

        <div className='people-view' id='people-advisory' role='tabpanel' aria-labelledby='people-tab-advisory' hidden={group !== 'advisory'}>
          <ViewHeading label='Selected experience / 02' title='Advisory Council.'><EditableCopy group="Our People" initial="Lapisan penasihat pilihan DB: invitation only, memberi nasihat strategis tanpa kewenangan otomatis atas redaksi atau pengelolaan PT.">{"Lapisan penasihat pilihan DB: invitation only, memberi nasihat strategis tanpa kewenangan otomatis atas redaksi atau pengelolaan PT."}</EditableCopy></ViewHeading>
          <ListControls list='advisory' />
          <div className='people-advisory'>
            {advisors.map((item, index) => (
              <button type='button' className='people-advisor' key={item.id} onClick={() => setDetail({
                title: item.title,
                photo: item.id,
                body: <>
                  <p><strong>{item.title}.</strong> {item.detail}</p>
                </>
              })}>
                <span className='portrait photo'>
                  <Portrait photo={item.id} alt={`Potret penasihat ${index + 1}`} />
                  <span className='people-photo-label'><EditableCopy group="Our People" initial="Illustration">{"Illustration"}</EditableCopy></span>
                </span>
                <strong><EditableCopy group="Our People" initial="Seat 0">{"Seat 0"}</EditableCopy>{index + 1} — <ListText list='advisory' item={item} /></strong>
                <small><ListText list='advisory' item={item} field='description' /></small>
                <span className='advisory-status'><EditableCopy group="Our People" initial="Click to view mandate ↗">{"Click to view mandate ↗"}</EditableCopy></span>
              </button>
            ))}
          </div>
          <p className='people-note'><EditableCopy group="Our People" initial="Foto di bagian ini adalah gambar ilustrasi untuk mockup, bukan foto atau identitas anggota resmi.">{"Foto di bagian ini adalah gambar ilustrasi untuk mockup, bukan foto atau identitas anggota resmi."}</EditableCopy></p>
          <div className='people-ethics'><h3><EditableCopy group="Our People" initial="Curated guidance for the district.">{"Curated guidance for the district."}</EditableCopy></h3><p><EditableCopy group="Our People" initial="Advisory Council menjadi kelompok penasihat pilihan yang membantu menjaga arah dan reputasi institusi. Usulan mandat: 4 pertemuan strategis per tahun, minimal 1 kontribusi bermakna, dan deklarasi konflik kepentingan. Klik tiap kartu untuk melihat fokus kursinya.">{"Advisory Council menjadi kelompok penasihat pilihan yang membantu menjaga arah dan reputasi institusi. Usulan mandat: 4 pertemuan strategis per tahun, minimal 1 kontribusi bermakna, dan deklarasi konflik kepentingan. Klik tiap kartu untuk melihat fokus kursinya."}</EditableCopy></p></div>
        </div>

        <div className='people-view' id='people-founding' role='tabpanel' aria-labelledby='people-tab-founding' hidden={group !== 'founding'}>
          <ViewHeading label='The inaugural class / 03' title='Founding Council.'><EditableCopy group="Our People" initial="Angkatan pertama Aliansi DB: kreator, jurnalis, dan new media builders. Seluruh kursi di bawah merupakan ">{"Angkatan pertama Aliansi DB: kreator, jurnalis, dan new media builders. Seluruh kursi di bawah merupakan "}</EditableCopy><strong><EditableCopy group="Our People" initial="slot perencanaan">{"slot perencanaan"}</EditableCopy></strong><EditableCopy group="Our People" initial=", bukan daftar anggota terpilih.">{", bukan daftar anggota terpilih."}</EditableCopy></ViewHeading>
          <div className='people-found-status'>
            <div className='people-found-intro'>
              <span className='micro'><EditableCopy group="Our People" initial="Class of 2027 / Proposed">{"Class of 2027 / Proposed"}</EditableCopy></span>
              <h3><EditableCopy group="Our People" initial="Independent voices.">{"Independent voices."}</EditableCopy><br /><EditableCopy group="Our People" initial="Collective strength.">{"Collective strength."}</EditableCopy></h3>
              <p><EditableCopy group="Our People" initial="24 perspektif, tiga dunia profesional, satu komitmen untuk informasi yang lebih baik.">{"24 perspektif, tiga dunia profesional, satu komitmen untuk informasi yang lebih baik."}</EditableCopy></p>
            </div>
            <div className='people-found-stats'>
              {foundingGroups.map(item => <div key={item.prefix}><b>{item.count}</b><small><EditableCopy group="Our People" initial={item.label} /></small></div>)}
            </div>
          </div>
          <div className='micro people-kicker'><EditableCopy group="Our People" initial="Explore the 24 proposed seats">{"Explore the 24 proposed seats"}</EditableCopy></div>
          <div className='people-filters' role='group' aria-label='Filter Founding Council'>
            {[{ prefix: '' as const, label: 'All 24' }, ...foundingGroups].map(item => (
              <button type='button' key={item.prefix} className={'people-filter' + (item.prefix === filter ? ' active' : '')}
                aria-pressed={item.prefix === filter} onClick={() => setFilter(item.prefix)}>
                <EditableCopy group='Our People' initial={item.label} />{'count' in item && ' · ' + item.count}
              </button>
            ))}
          </div>
          <div className='people-member-grid' aria-live='polite'>
            {foundingSeats.filter(seat => !filter || seat.prefix === filter).map(seat => {
              return (
                <button type='button' className={'people-member ' + seatCategories[seat.prefix]} key={seat.code}
                  onClick={() => setDetail({
                    title: seat.code,
                    photo: 'founding-' + seat.code,
                    body: <>
                      <p><strong><EditableCopy group="Our People" initial={seatRoles[seat.prefix]} /><EditableCopy group="Our People" initial=" seat.">{" seat."}</EditableCopy></strong><EditableCopy group="Our People" initial=" Ini adalah slot perencanaan untuk Founding Council Class of 2027.">{" Ini adalah slot perencanaan untuk Founding Council Class of 2027."}</EditableCopy></p>
                      <p><EditableCopy group="Our People" initial={seat.focus} /></p>
                      <p className='note'><EditableCopy group="Our People" initial="Saat nama anggota sudah final, kartu ini dapat menampilkan foto, bio singkat, peran, kota, dan tautan detail profil.">{"Saat nama anggota sudah final, kartu ini dapat menampilkan foto, bio singkat, peran, kota, dan tautan detail profil."}</EditableCopy></p>
                    </>
                  })}>
                  <span className='member-photo'><Portrait photo={'founding-' + seat.code} alt='Potret anggota' /></span>
                  <span><span className='member-code'>{seat.code} · <EditableCopy group='Our People' initial={seatRoles[seat.prefix]} /></span><span className='member-label'><EditableCopy group="Our People" initial="Seat to be nominated">{"Seat to be nominated"}</EditableCopy></span></span>
                  <span className='member-open'><EditableCopy group="Our People" initial="Open profile ↗">{"Open profile ↗"}</EditableCopy></span>
                </button>
              )
            })}
          </div>
          <p className='people-note'><EditableCopy group="Our People" initial="Semua foto adalah ilustrasi tata letak, bukan foto anggota yang sudah terpilih. Kriteria usulan: karya/kompetensi, komitmen kontribusi, integritas, kemampuan kolaborasi, dan perspektif unik. Target awal 12 bulan dengan evaluasi berkala. Status “Founding” adalah pengakuan angkatan perintis, bukan kepemilikan saham atau jabatan direksi.">{"Semua foto adalah ilustrasi tata letak, bukan foto anggota yang sudah terpilih. Kriteria usulan: karya/kompetensi, komitmen kontribusi, integritas, kemampuan kolaborasi, dan perspektif unik. Target awal 12 bulan dengan evaluasi berkala. Status “Founding” adalah pengakuan angkatan perintis, bukan kepemilikan saham atau jabatan direksi."}</EditableCopy></p>
        </div>

        <p className='people-note'><EditableCopy group="Our People" initial="Foto di bagian ini adalah gambar ilustrasi untuk mockup, bukan foto atau identitas anggota resmi.">{"Foto di bagian ini adalah gambar ilustrasi untuk mockup, bukan foto atau identitas anggota resmi."}</EditableCopy></p>
        <div className='people-ethics'>
          <h3><EditableCopy group="Our People" initial="One standard.">{"One standard."}</EditableCopy><br /><EditableCopy group="Our People" initial="Public interest first.">{"Public interest first."}</EditableCopy></h3>
          <p><EditableCopy group="Our People" initial="Setiap Council memiliki mandat tertulis, pengelolaan konflik kepentingan, dan batas kewenangan yang jelas. Ini adalah desain organisasi untuk diskusi; tidak menyatakan bahwa pengangkatan, perekrutan, atau pendaftaran sudah dibuka.">{"Setiap Council memiliki mandat tertulis, pengelolaan konflik kepentingan, dan batas kewenangan yang jelas. Ini adalah desain organisasi untuk diskusi; tidak menyatakan bahwa pengangkatan, perekrutan, atau pendaftaran sudah dibuka."}</EditableCopy></p>
        </div>
      </div>
    </section>

    {home && <VoicesOverview home />}

    <dialog className='reference-people-dialog' ref={dialog} aria-labelledby='reference-profile-title' onClose={() => setDetail(null)}>
      <form method='dialog'><button type='submit' aria-label='Tutup dialog' autoFocus>×</button></form>
      <div className='micro people-kicker'><EditableCopy group="Our People" initial="Distrik Berisik / Preview">{"Distrik Berisik / Preview"}</EditableCopy></div>
      <h2 id='reference-profile-title'>{detail && <EditableCopy group='Our People' initial={detail.title} />}</h2>
      {detail && <Portrait photo={detail.photo} alt={'Potret ' + peopleCopy(detail.title)} />}
      {detail?.body}
    </dialog>
  </>
}
