import { ArrowRight, Mail, Menu, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { EditorialCollection } from '@/components/cms-public'
import { MenuVertical } from '@/components/ui/menu-vertical'
import { SocialIcon } from '@/components/ui/pushpin-tear-footer'
import { useMuseumMotion } from '@/components/museum-motion'
import { entryBases, publicContact, visibleEntries } from '@/content/cms'
import { photoPlacement, useCms, useCopy } from '@/content/cms-context'
import { allianceTitle, heroDescription, researchAreas, researchQuestion, segments, sessions, supportRoutes } from '@/content/blueprint'
import { districtPages, ecosystemPillars, landingAnchors, legacyServices, peopleText } from '@/content/district'
import { homeHero, homeIntro, homeSections } from '@/content/home'
import { FOOTER_MOTTO } from '@/content/site'
import studio from './assets/db-studio.webp'
import plates from './assets/db-ecosystem-plates.webp'
import './styles/museum.css'

const FeaturedPrograms = lazy(() => import('@/components/district-sections').then(module => ({ default: module.FeaturedPrograms })))
const ToolPreviews = lazy(() => import('@/components/district-sections').then(module => ({ default: module.ToolPreviews })))
const SessionSections = lazy(() => import('@/components/district-sections').then(module => ({ default: module.SessionSections })))
const ProgramBooks = lazy(() => import('@/components/program-books'))

type Link = { path: string; label: string }

function sceneLink(path: string) {
  const section = landingAnchors.get(path)
  return section ? '#' + section : path === '/' ? '#opening' : path
}

const chars = (text: string) => ({ '--len': text.length }) as CSSProperties
const loading = <p className='db-section-loading' role='status'>Memuat bagian ini…</p>
const Stroke = ({ animated = true }: { animated?: boolean }) => <span className='m-stroke' aria-hidden='true' data-8b-motion={animated ? 'stroke' : undefined} />

function MuseumButton({ href, children, outline = false }: { href: string; children: ReactNode; outline?: boolean }) {
  const button = outline ? 'm-btn-2' : 'm-btn'
  return <a className={button} href={href}><span className={button + '__icon'}><ArrowRight aria-hidden='true' /></span>{children}</a>
}

function Surface({ rows }: { rows: [string, ReactNode][] }) {
  return <dl className='m-surface'>{rows.map(([key, value]) => <div className='m-surface__row' key={key}>
    <dt className='m-text-2'>{key}</dt><dd className='m-text'>{value}</dd><span aria-hidden='true' className='m-surface__rule' />
  </div>)}</dl>
}

function Lens({ src, alt, className }: { src: string; alt: string; className: string }) {
  return <figure className={className + ' m-lens'} data-8b-motion='lens'>
    <img className='m-lens__ink' src={src} alt={alt} loading='lazy' />
    <span className='m-lens__lens' aria-hidden='true'><img src={src} alt='' loading='lazy' /></span>
  </figure>
}

export default function PublicHome({ brand, navigation, footer }: { brand: string; navigation: Link[]; footer: Link[] }) {
  const { snapshot, images } = useCms()
  const contact = publicContact(snapshot.contact)
  const copy = useCopy('Home')
  const newsCopy = useCopy('Insights')
  const researchCopy = useCopy('Research')
  const sessionCopy = useCopy('Discovery Sessions')
  const ecosystemCopy = useCopy('Ekosistem')
  const legacyCopy = useCopy('LEGACY')
  const peopleCopy = useCopy('Our People')
  const voicesCopy = useCopy('100 Voices')
  const allianceCopy = useCopy('Alliance')
  const footerCopy = useCopy('Footer')
  const poster = photoPlacement(snapshot.photos['hero-portrait'], images)
  const researchPhoto = photoPlacement(snapshot.photos['research-fieldwork'], images)
  const communityPhoto = photoPlacement(snapshot.photos['home-story'], images)
  const [failedPoster, setFailedPoster] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [navState, setNavState] = useState({ solid: false, hidden: false })
  const root = useRef<HTMLDivElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const menuClose = useRef<HTMLButtonElement>(null)
  const overlay = useRef<HTMLElement>(null)
  const articles = visibleEntries(snapshot, 'articles').sort((a, b) => b.date.localeCompare(a.date))
  const lead = articles[0]
  const exhibitionPhoto = photoPlacement(lead?.image ?? snapshot.photos['insights-editorial'], images)
  const openingPhoto = poster && failedPoster !== poster.src ? poster : null
  const openingSrc = openingPhoto?.src ?? studio
  const openingAlt = openingPhoto?.alt ?? 'Ilustrasi dua kreator bekerja di studio rekaman'
  const hallItems = [...ecosystemPillars,
    { title: 'Newstrict', description: districtPages.newstrict.description, path: '/newstrict' },
    { title: 'Tools', description: 'Alat untuk menyiapkan karya dan memeriksa kesiapan publikasi.', path: '/tools' }]
  const archives = [...segments.map(segment => ({ title: copy(segment.title), description: copy(segment.description), path: segment.path })),
    { title: copy(homeSections.manifestoTitle), description: copy(homeSections.manifestoText), path: '/about/manifesto' }]
  const mainLinks = navigation.filter(link => link.path !== '/')
  useMuseumMotion(root, menuOpen)

  useEffect(() => {
    let frame = 0
    let last = scrollY
    function update() {
      frame = 0
      const position = Math.max(0, scrollY)
      const direction = Math.sign(position - last)
      setNavState(previous => {
        const hidden = position > 120 && (direction === 0 ? previous.hidden : direction > 0)
        return previous.hidden === hidden && previous.solid === (position > 40) ? previous : { solid: position > 40, hidden }
      })
      last = position
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll) }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const close = menuClose.current
    const bodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    close?.focus()
    function keydown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButton.current?.focus()
      }
      if (event.key !== 'Tab') return
      const last = overlay.current?.querySelector<HTMLAnchorElement>('li:last-child a')
      if (event.shiftKey && document.activeElement === close && last) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); close?.focus() }
    }
    document.addEventListener('keydown', keydown)
    return () => { document.body.style.overflow = bodyOverflow; document.removeEventListener('keydown', keydown) }
  }, [menuOpen])

  function closeMenu() {
    setMenuOpen(false)
    menuButton.current?.focus()
  }

  return <div className='db-museum' ref={root}>
    <header id='navigation' data-8b-section='navigation' className='l-grid' role='banner'>
      <div className={'nav__bar' + (navState.solid ? ' is-solid' : '') + (navState.hidden && !menuOpen ? ' is-hidden' : '')}>
        <a className='nav__mark m-text-2' href='#opening'><i aria-hidden='true' />{brand}</a>
        <nav className='nav__links' aria-label='Navigasi utama'>{mainLinks.slice(0, 5).map(link => <a className='m-text-2' href={sceneLink(link.path)} key={link.path}>{link.label}</a>)}</nav>
        <div className='nav__own'>
          <div className='nav__social'>{contact.social.slice(0, 1).map(link => <a className='m-icon' href={link.path} key={link.path} aria-label={link.label}><SocialIcon href={link.path} /></a>)}</div>
          <a className='nav__contact' href='#contact' aria-label='Kontak'><Mail size={17} aria-hidden='true' /><span>Kontak</span></a>
          <button className='m-icon nav__menu-btn' ref={menuButton} type='button' aria-label='Buka menu' aria-controls='museum-menu' aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><Menu aria-hidden='true' /></button>
        </div>
      </div>
      <nav ref={overlay} id='museum-menu' aria-label='Menu situs' className={'nav__overlay' + (menuOpen ? ' is-open' : '')} aria-hidden={!menuOpen} inert={!menuOpen}>
        <button ref={menuClose} className='nav__close m-icon' type='button' aria-label='Tutup menu' onClick={closeMenu}><X aria-hidden='true' /></button>
        <MenuVertical
          menuItems={[...mainLinks.map(link => ({ label: link.label, href: sceneLink(link.path) })), { label: 'Kontak', href: '#contact' }]}
          color='var(--color-6)'
          linkClassName='m-text-4'
          onSelect={() => setMenuOpen(false)}
        />
      </nav>
    </header>

    <section id='opening' data-8b-section='opening' className='l-grid'>
      <figure className='op-figure'>
        <div className='op-stage'>
          <div className='op-ink'><div className='op-plate'><div className='op-plate-in'>
            <img src={openingSrc} alt={openingAlt} fetchPriority='high' onError={() => { if (openingPhoto) setFailedPoster(openingPhoto.src) }} />
          </div></div></div>
          <div className='op-lensbox' aria-hidden='true'><div className='op-lens'>
            <span className='op-lens__base' /><span className='op-lens__warm' /><div className='op-lens__fix'><div className='op-plate'><div className='op-plate-in'>
              <img src={openingSrc} alt='' />
            </div></div></div>
          </div></div>
        </div>
        {(!openingPhoto || openingPhoto.caption || openingPhoto.credit) && <figcaption className='op-caption'>
          {!openingPhoto && <span>Ilustrasi studio · {brand}</span>}
          {openingPhoto?.caption && <span>{openingPhoto.caption}</span>}
          {openingPhoto?.credit && (openingPhoto.creditUrl ? <a href={openingPhoto.creditUrl}>{openingPhoto.credit}</a> : <span>{openingPhoto.credit}</span>)}
        </figcaption>}
      </figure>
      <div className='op-second'><div className='op-second__panel'>
        <h1 className='m-text-4'>{copy(homeHero.headline)}</h1>
        <p className='m-text'>{snapshot.copy['Hero Elias']?.[heroDescription] ?? homeIntro}</p>
        <div className='op-cta'>
          <a className='op-entry-link' href='#halls'>Lihat galeri <ArrowRight size={19} aria-hidden='true' /></a>
          <a className='op-secondary-link' href='#visit'>Jelajahi Distrik</a>
        </div>
      </div></div>
    </section>

    <section id='halls' data-8b-section='halls'>
      <div className='hl-stage'><div className='hl-track' data-8b-items=':scope > .hl-hall'>
        <header className='hl-intro'><h2 className='m-text-4'>{copy(homeSections.ecosystemTitle)}</h2><p className='m-text-5'>{copy(homeSections.ecosystemText)}</p></header>
        {hallItems.map((item, index) => <article key={item.path} className='hl-hall'>
          <h3 className='hl-name m-text-3' style={chars(ecosystemCopy(item.title))}>{ecosystemCopy(item.title)}<Stroke animated={false} /></h3>
          <figure className='hl-plate m-plate' data-sheet={index < 4 || undefined}><img src={index < 4 ? plates : studio} alt='' loading='lazy' /></figure>
          <p className='m-text'>{ecosystemCopy(item.description)}</p><a className='m-link' href={sceneLink(item.path)}>Jelajahi {ecosystemCopy(item.title)}</a>
        </article>)}
      </div></div>
    </section>

    <section id='exhibition' data-8b-section='exhibition'>
      <svg className='ex-defs' aria-hidden='true' focusable='false' width='0' height='0'>
        <filter id='ex-sep-c' colorInterpolationFilters='sRGB'><feColorMatrix type='matrix' values='1.1 0 0 0 0 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0' /></filter>
        <filter id='ex-sep-m' colorInterpolationFilters='sRGB'><feColorMatrix type='matrix' values='0 0 0 0 1 0 1.1 0 0 0 0 0 0 0 1 0 0 0 1 0' /></filter>
        <filter id='ex-sep-y' colorInterpolationFilters='sRGB'><feColorMatrix type='matrix' values='0 0 0 0 1 0 0 0 0 1 0 0 1.1 0 0 0 0 0 1 0' /></filter>
      </svg>
      <h2 className='ex-title m-text-3'><span className='ex-w ex-w--1' style={chars('Newstrict')}>Newstrict</span>{' '}<span className='ex-w ex-w--2' style={chars('Editorial')}>Editorial</span><Stroke /></h2>
      <div className='ex-body'>
        <figure className='ex-sheet'><div className='ex-print'>
          {['c', 'm', 'y'].map(channel => <img className={'ex-sep ex-sep--' + channel} src={exhibitionPhoto?.src ?? studio} alt='' key={channel} loading='lazy' />)}
          <img className='ex-true' src={exhibitionPhoto?.src ?? studio} alt={exhibitionPhoto?.alt ?? 'Ilustrasi studio Distrik Berisik'} loading='lazy' />
        </div><figcaption className='m-text-2'>{exhibitionPhoto?.caption || 'Ruang editorial Distrik Berisik'}{exhibitionPhoto?.credit && ' · ' + exhibitionPhoto.credit}</figcaption></figure>
        <div className='ex-info'>
          <p className='m-text-5'>{lead?.title ?? districtPages.newstrict.description}</p>
          <p className='m-text'>{lead?.description ?? 'News with context. Questions with consequence.'}</p>
          <MuseumButton href={lead ? entryBases.articles + lead.slug : '/newstrict'} outline>{lead ? 'Baca artikel' : 'Buka Newstrict'}</MuseumButton>
        </div>
      </div>
      <EditorialCollection collection='articles' filters preview />
    </section>

    <section id='drawers' data-8b-section='drawers'>
      <div className='dr-intro'><h2 className='m-text-4'>{copy(homeSections.manifestoTitle)}</h2><p className='m-text-5'>{copy(homeSections.manifestoText)}</p>
        <div className='dr-act'><MuseumButton href='/about/manifesto' outline>Baca manifesto</MuseumButton></div></div>
      <ol className='dr-cabinet' data-8b-items=':scope > .dr-drawer'>
        {archives.map(item => <li className='dr-drawer' key={item.path}>
          <div className='dr-front'><Stroke animated={false} /><div><h3 className='m-text-4'><a href={item.path}>{item.title}</a></h3><p className='m-text'>{item.description}</p></div></div>
          <div className='dr-slot'><figure className='dr-tray museum-plate-crop'><img src={plates} alt='' loading='lazy' /></figure></div>
        </li>)}
      </ol>
    </section>

    <section id='field' data-8b-section='field'>
      <span className='fd-glyph fd-glyph--1 m-glyph' aria-hidden='true' data-8b-motion='drift'>+</span>
      <span className='fd-glyph fd-glyph--2 m-glyph' aria-hidden='true' data-8b-motion='drift'>≈</span>
      <div className='fd-grid'>
        <Lens className='fd-photo' src={researchPhoto?.src ?? studio} alt={researchPhoto?.alt ?? 'Ilustrasi studio Distrik Berisik'} />
        <div className='fd-text'><h2 className='m-text-4'><Stroke />{researchCopy(researchQuestion)}</h2>
          <ul className='fd-list'>{researchAreas.map(area => <li key={area.title}><h3 className='m-text-4'>{researchCopy(area.title)}</h3><p className='m-text'>{researchCopy(area.description)}</p></li>)}</ul>
          <a className='m-link' href='/research/beyond-attention'>Baca fokus riset</a>
        </div>
      </div>
      <EditorialCollection collection='publications' title='Publikasi riset' />
    </section>

    <section id='learn' data-8b-section='learn'>
      <div className='ln-head'><h2 className='m-text-3' style={chars('Program')}>Program<Stroke animated={false} /></h2><p className='m-text-5'>{copy(homeSections.programTitle)}</p></div>
      <div className='ln-tray' data-8b-items=':scope > .ln-card'>{sessions.map((session, index) => <article className='ln-card' key={session.audience} style={{
        '--learn-article-ln-card-translate-from': ['-6vw', '5vw', '-3vw', '7vw'][index],
        '--learn-article-ln-card-translate-from-2': ['14vh', '-4vh', '20vh', '8vh'][index],
        '--learn-article-ln-card-rotate-from': ['-9deg', '7deg', '-4deg', '11deg'][index],
        '--learn-article-ln-card-translate-from-m': ['-2.7vw', '2.25vw', '-1.35vw', '3.15vw'][index],
        '--learn-article-ln-card-translate-from-2-m': ['6.3vh', '-1.8vh', '9vh', '3.6vh'][index],
        '--learn-article-ln-card-rotate-from-m': ['-4.05deg', '3.15deg', '-1.8deg', '4.95deg'][index],
      } as CSSProperties}>
        <figure className='museum-plate-crop'><img src={plates} alt='' loading='lazy' /></figure>
        <div className='ln-body'><h3 className='m-text-4'>{sessionCopy(session.title)}</h3><p className='m-text-2'>{sessionCopy(session.audience)}</p><p className='m-text'>{sessionCopy(session.description)}</p><a className='m-link' href='#session-request'>Minta sesi</a></div>
      </article>)}</div>
      <Suspense fallback={loading}><FeaturedPrograms /><ProgramBooks /></Suspense>
    </section>

    <section id='lates' data-8b-section='lates'>
      <figure className='lt-photo'><img src={communityPhoto?.src ?? studio} alt={communityPhoto?.alt ?? 'Ilustrasi studio Distrik Berisik'} loading='lazy' /></figure>
      <p className='lt-word m-text-3' style={chars('LEGACY')} aria-hidden='true'>LEGACY</p>
      <div className='lt-body'>
        <div className='lt-intro'><h2 className='m-text-4'>LEGACY</h2><p className='m-text'>{legacyCopy(districtPages.legacy.description)}</p></div>
        <ol className='lt-list' data-8b-items=':scope > li'>
          {legacyServices.map(item => <li key={item.title}><h3 className='m-text-4'>{legacyCopy(item.title)}</h3><p className='m-text'>{legacyCopy(item.description)}</p><a className='m-link' href='/legacy'>Lihat layanan</a><span className='lt-glow' aria-hidden='true' /></li>)}
          <li><h3 className='m-text-4'>{peopleCopy(peopleText.governanceTitle)}</h3><p className='m-text'>{peopleCopy(peopleText.governanceDescription)}</p><a className='m-link' href='/people'>Our People</a><span className='lt-glow' aria-hidden='true' /></li>
          <li><h3 className='m-text-4'>{voicesCopy(districtPages.voices100.title)}</h3><p className='m-text'>{voicesCopy(districtPages.voices100.description)}</p><a className='m-link' href='/100-voices'>100 Voices</a><span className='lt-glow' aria-hidden='true' /></li>
        </ol>
      </div>
    </section>

    <section id='support' data-8b-section='support'>
      <div className='sp-head'><div className='sp-text'><h2 className='m-text-4'>{copy(homeSections.supportTitle)}</h2><p className='m-text-5'>{copy(homeSections.supportText)}</p><p className='m-text'>{allianceCopy(allianceTitle)}</p></div>
        <Lens className='sp-cat' src={communityPhoto?.src ?? studio} alt={communityPhoto?.alt ?? 'Ilustrasi studio Distrik Berisik'} />
      </div>
      <div className='sp-labels' data-8b-items=':scope > .sp-label'>
        <article className='sp-label'><h3 className='m-text-4'>Alliance</h3><Surface rows={[[ 'Untuk', 'Kreator, jurnalis, dan organisasi media' ]]} /><MuseumButton href='/alliance/apply'>Keanggotaan</MuseumButton></article>
        {supportRoutes.map(item => <article className='sp-label' key={item.path}><h3 className='m-text-4'>{item.title}</h3><Surface rows={[[ 'Dukungan', item.description ]]} /><MuseumButton href={item.path}>Lihat pilihan</MuseumButton></article>)}
      </div>
    </section>

    <section id='visit' data-8b-section='visit'>
      <figure className='vs-photo'><img src={openingSrc} alt='' loading='lazy' /></figure>
      <div className='vs-body'>
        <h2 className='m-text-4'>Mulai dari kebutuhanmu.</h2>
        <div className='vs-table' data-8b-items=':scope > .vs-col'>
          {[
            ['Find Your Path', '/tools/find-your-path', 'Temukan jalur sesuai peran dan kebutuhan.'],
            ['Creator DNA', '/tools/creator-dna', 'Kenali cara Anda membuat karya informasi.'],
            ['Quality Check', '/tools/quality-check', 'Periksa karya sebelum dipublikasikan.'],
            ['Information Diet', '/tools/information-diet', 'Perkirakan waktu untuk mengonsumsi informasi.'],
          ].map(([title, href, description], index) => <div className='vs-col' key={href} style={{ '--i': index, '--visit-div-vs-col-translate-from-2': (50 + index * 20) + 'px' } as CSSProperties}>
            <h3 className='m-text-2'><a href={href}>{title}</a></h3><p className='m-text'>{description}</p>
          </div>)}
        </div>
        <div className='vs-act'><MuseumButton href='#coba-alat' outline>Coba cepat</MuseumButton><MuseumButton href='/tools'>Buka Tools</MuseumButton></div>
      </div>
    </section>

    <section id='faq' data-8b-section='faq'>
      <div className='fq-grid'>
        <div className='fq-head'><h2 className='m-text-4'><Stroke />Sebelum mulai</h2><p className='m-text'>Temukan panduan, program, dan kanal yang cocok.</p></div>
        <div className='fq-list' data-8b-items=':scope > details'>
          {[
            ['Bagaimana memilih sesi?', 'Find Your Path memberi rekomendasi sesuai peran, tahap, dan kebutuhan Anda.', '/tools/find-your-path'],
            ['Di mana saya bisa membaca karya terbit?', 'Newstrict memuat artikel dan riset memuat publikasi yang sudah tersedia.', '/newstrict'],
            ['Bagaimana bergabung dengan Alliance?', 'Halaman keanggotaan menjelaskan jalur individu dan institusi.', '/alliance/apply'],
            ['Bagaimana mendukung Distrik Berisik?', 'Dukungan dapat berupa pendanaan, kemitraan, atau sumber daya.', '/support'],
            ['Bagaimana menghubungi tim?', 'Gunakan alamat email atau kanal resmi yang tercantum pada halaman kontak.', '#contact'],
          ].map(([question, answer, href]) => <details key={question}><summary className='m-text-4'><span>{question}</span><span className='fq-mark' aria-hidden='true' /></summary><p className='m-text'>{answer} <a className='m-link' href={href}>Lihat panduan</a></p></details>)}
        </div>
      </div>
    </section>

    <section id='contact' data-8b-section='contact'>
      <div className='ct-head'><h2 className='m-text-4'>Mari terhubung.</h2><p className='m-text-5'>Pilih kanal sesuai kebutuhan Anda.</p></div>
      <div className='ct-grid' data-8b-items=':scope > .ct-col'>
        <div className='ct-col'><h3 className='m-text-4'>Kontak</h3><a className='m-link' href={'mailto:' + contact.email}>{contact.email}</a></div>
        <div className='ct-col' style={{ '--contact-div-ct-col-translate-from-2': '18vh', '--contact-div-ct-col-translate-from-2-m': '6.3vh' } as CSSProperties}><h3 className='m-text-4'>Sesi</h3><a className='m-link' href='#session-request'>Discovery Sessions</a></div>
        <div className='ct-col' style={{ '--contact-div-ct-col-translate-from-2': '27vh', '--contact-div-ct-col-translate-from-2-m': '9.45vh' } as CSSProperties}><h3 className='m-text-4'>Kemitraan</h3><a className='m-link' href={contact.partnershipEmail ? 'mailto:' + contact.partnershipEmail : '/support/partnership'}>Hubungi tim kemitraan</a></div>
        <div className='ct-col' style={{ '--contact-div-ct-col-translate-from-2': '36vh', '--contact-div-ct-col-translate-from-2-m': '12.6vh' } as CSSProperties}><h3 className='m-text-4'>Ikuti kami</h3>
          <ul>{contact.social.map(link => <li key={link.path}><a className='m-link' href={link.path}>{link.label}</a></li>)}{contact.newsletterUrl && <li><a className='m-link' href={contact.newsletterUrl}>Daftar newsletter</a></li>}</ul>
        </div>
      </div>
      <div id='session-request' className='museum-intake db-container'><Suspense fallback={loading}><SessionSections /></Suspense></div>
      <div id='coba-alat' className='museum-intake db-container'><Suspense fallback={loading}><ToolPreviews /></Suspense></div>
    </section>

    <footer id='footer' data-8b-section='footer' className='l-grid' role='contentinfo'>
      <p className='ft-word m-text-3' style={chars(brand)} aria-hidden='true'>{brand}<Stroke /></p>
      <div className='ft-cols'>
        <div><h3 className='m-text-2'>Tentang</h3><ul className='m-text'><li>{footerCopy(FOOTER_MOTTO)}</li><li><a href='/about'>Tentang {brand}</a></li></ul></div>
        <div><h3 className='m-text-2'>Jelajahi</h3><ul className='m-text'>{footer.map(link => <li key={link.path}><a href={sceneLink(link.path)}>{link.label}</a></li>)}</ul></div>
        <div><h3 className='m-text-2'>Dukungan</h3><ul className='m-text'>{supportRoutes.map(item => <li key={item.path}><a href={item.path}>{item.title}</a></li>)}</ul></div>
        <div><h3 className='m-text-2'>Kontak</h3><ul className='m-text'><li><a href={'mailto:' + contact.email}>{contact.email}</a></li>{contact.social.map(link => <li key={link.path}><a href={link.path}>{link.label}</a></li>)}</ul></div>
      </div>
      <div className='ft-base m-text'><p>© {brand} · Desain dasar <a href='https://8b.com/'>8B</a></p><a href='#opening'>Kembali ke atas</a></div>
    </footer>
  </div>
}
