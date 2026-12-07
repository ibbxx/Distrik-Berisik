import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDownRight, Menu, X } from 'lucide-react'
import { EditorialCollection } from '@/components/cms-public'
import { MenuVertical } from '@/components/ui/menu-vertical'
import { HomePeople } from '@/components/home-people'
import { publicContact } from '@/content/cms'
import { photoPlacement, useCms, useCopy } from '@/content/cms-context'
import { allianceTitle, heroDescription, researchAreas, researchQuestion } from '@/content/blueprint'
import { districtPages, ecosystemPillars, landingAnchors, legacyIndependence, legacyServices } from '@/content/district'
import { homeHero, homeIntro, homeSections } from '@/content/home'
import { FOOTER_MOTTO } from '@/content/site'
import './styles/reference-home.css'

const FeaturedPrograms = lazy(() => import('@/components/district-sections').then(module => ({ default: module.FeaturedPrograms })))
const ToolPreviews = lazy(() => import('@/components/district-sections').then(module => ({ default: module.ToolPreviews })))
const SessionSections = lazy(() => import('@/components/district-sections').then(module => ({ default: module.SessionSections })))

type Link = { path: string; label: string }

const loading = <p role='status'>Memuat bagian ini…</p>
const districts = ['Newsroom', 'Library', 'Lab', 'Academy', 'Plaza', 'Studio', 'Forum', 'Gateway', 'Town Hall']
const roles = [
  { title: 'Creators', role: 'Creator', description: 'Berkarya dengan substansi. Bertumbuh tanpa kehilangan tanggung jawab.' },
  { title: 'Journalists', role: 'Journalist', description: 'Perluas kemampuan bercerita, distribusi, dan koneksi dengan audiens baru.' },
  { title: 'Media', role: 'Media', description: 'Menemukan talenta, memperbarui cara bekerja, dan mengembangkan kolaborasi.' }
]

function sceneLink(path: string) {
  const section = landingAnchors.get(path)
  return section ? '#' + section : path === '/' ? '#opening' : path
}

function Cta({ href, children, tone = 'terra', down = false }: { href: string; children: ReactNode; tone?: 'terra' | 'light' | 'ghost'; down?: boolean }) {
  return <a href={href} className={'btn ' + tone}>{children}{down && <ArrowDownRight size={16} aria-hidden />}</a>
}

function HomeHeader({ brand, links }: { brand: string; links: Link[] }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open])

  return <header className='reference-header' id='navigation' role='banner'>
    <div className='wrap header-row'>
      <a className='brand' href='#opening'><span className='brand-mark' aria-hidden='true'>DB.</span><span>{brand}<small className='brand-sub'>The home of better information</small></span></a>
      <nav className='nav' aria-label='Navigasi utama'>{links.map(link => <a key={link.path} href={sceneLink(link.path)}>{link.label}</a>)}</nav>
      <div className='header-actions'>
        <div className='join'><Cta href='/alliance'>Join the District</Cta></div>
        <button type='button' className='hamb' ref={toggle} aria-label={open ? 'Tutup menu' : 'Buka menu'} aria-expanded={open} aria-controls='museum-menu' onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
    </div>
    <nav id='museum-menu' className='reference-menu' aria-label='Menu situs' hidden={!open}>
      <MenuVertical menuItems={[...links.map(link => ({ label: link.label, href: sceneLink(link.path) })), { label: 'Kontak', href: '#contact' }]}
        color='var(--terra)' linkClassName='reference-nav-link' onSelect={() => { setOpen(false); toggle.current?.focus({ preventScroll: true }) }} />
    </nav>
  </header>
}

export default function PublicHome({ brand, navigation, footer }: { brand: string; navigation: Link[]; footer: Link[] }) {
  const home = useRef<HTMLDivElement>(null)
  const { snapshot, images } = useCms()
  const copy = useCopy('Home')
  const newsCopy = useCopy('Newstrict')
  const ecosystemCopy = useCopy('Ekosistem')
  const legacyCopy = useCopy('LEGACY')
  const allianceCopy = useCopy('Alliance')
  const researchCopy = useCopy('Research')
  const footerCopy = useCopy('Footer')
  const placement = photoPlacement(snapshot.photos['hero-portrait'], images)
  const [failedPoster, setFailedPoster] = useState('')
  const poster = placement && placement.src !== failedPoster ? placement : null
  const contact = publicContact(snapshot.contact)
  const heading = copy(homeHero.headline)
  const programHeading = copy(homeSections.programTitle)

  useEffect(() => {
    const root = home.current
    if (!root) return
    const layers = Array.from(root.querySelectorAll<HTMLElement>('[data-parallax]'), element => ({
      element,
      track: element.parentElement!,
      distance: Number(element.dataset.parallax)
    }))
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
    let frame = 0

    function update() {
      frame = 0
      const height = window.innerHeight
      const scale = window.innerWidth <= 800 ? 0.8 : 1
      const offsets = layers.map(({ track, distance }) => {
        const rect = track.getBoundingClientRect()
        const progress = Math.min(1, Math.max(0, (height - rect.top) / (height + rect.height)))
        return (2 * progress - 1) * distance * scale
      })
      layers.forEach(({ element }, index) => element.style.setProperty('--parallax-y', `${offsets[index]}px`))
    }

    function requestUpdate() {
      if (motion.matches && !frame) frame = window.requestAnimationFrame(update)
    }

    function syncMotion() {
      window.cancelAnimationFrame(frame)
      frame = 0
      if (motion.matches) requestUpdate()
      else layers.forEach(({ element }) => element.style.removeProperty('--parallax-y'))
    }

    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate)
    motion.addEventListener('change', syncMotion)
    const resize = new ResizeObserver(requestUpdate)
    resize.observe(root)
    requestUpdate()

    return () => {
      resize.disconnect()
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
      motion.removeEventListener('change', syncMotion)
    }
  }, [])

  return <div className='db-reference-home' ref={home}>
    <HomeHeader brand={brand} links={navigation} />

    <section className='hero' id='opening'>
      <div className='wrap hero-grid'>
        <div>
          <p className='hero-kicker'><span className='dot' aria-hidden='true' /> The home of better information / Indonesia</p>
          <h1 className='display'>{heading === homeHero.headline ? <>Dari suara,<br />menjadi<br /><i>daya.</i></> : heading}</h1>
          <p className='overline'>Where creators meet journalism.</p>
          <p className='hero-desc'>{snapshot.copy['Hero Elias']?.[heroDescription] ?? homeIntro}</p>
          <div className='hero-ctas'><Cta href='#visit' tone='light'>Find Your Path</Cta><Cta href='#halls' tone='ghost' down>Explore the District</Cta></div>
        </div>
        <div className='poster-track'>
          <figure className='poster' data-parallax='164'>
            <div className='poster-frame' aria-hidden='true' />
            <div className='poster-slab'>
              {poster ? <img src={poster.src} alt={poster.alt} fetchPriority='high' onError={() => setFailedPoster(poster.src)} /> : <><span className='poster-circle' aria-hidden='true' /><span className='poster-star' aria-hidden='true'>*</span><span className='poster-label'>Information<br />with impact ↗</span></>}
            </div>
            <div className='poster-sticker'>Berisi.<br />Berisik.<br />Berdampak.</div>
            {poster && (poster.caption || poster.credit) && <figcaption>{poster.caption} {poster.creditUrl && poster.credit ? <a href={poster.creditUrl}>{poster.credit}</a> : poster.credit}</figcaption>}
          </figure>
        </div>
      </div>
    </section>

    <section className='intro wrap' id='drawers'>
      <div className='intro-grid'>
        <div><p className='micro eyebrow'>Our Manifesto</p><h2 className='big-quote serif'>{copy(homeSections.manifestoTitle)}</h2></div>
        <div className='intro-copy'><p>{copy(homeSections.manifestoText)}</p><Cta href='/about/manifesto' tone='ghost'>Baca manifesto</Cta></div>
      </div>
      <div className='role-grid'>{roles.map((role) => <a key={role.role} className='role' href={'/tools?role=' + role.role + '#tools-preview'}>
        <span className='role-num'>Who we serve</span><h3 className='role-name'>{role.title}.</h3><p>{role.description}</p><span className='micro'>Temukan jalurmu ↗</span>
      </a>)}</div>
    </section>

    <section className='ecosystem' id='halls'><div className='wrap ecosystem-layout'>
      <div className='section-top'><div><p className='micro eyebrow'>The Ecosystem</p><h2 className='display section-head'>{copy(homeSections.ecosystemTitle)}</h2></div><p className='section-lead'>{ecosystemCopy(districtPages.ecosystem.description)}</p></div>
      <div className='pillar-grid'>{ecosystemPillars.map((pillar) => <a className='pillar' key={pillar.path} href={pillar.path}><h3>{ecosystemCopy(pillar.title)}</h3><p>{ecosystemCopy(pillar.description)}</p><span className='ar' aria-hidden='true'>↗</span></a>)}</div>
    </div></section>

    <section className='newstrict' id='exhibition'><div className='wrap'>
      <div className='pub-banner'><div><p className='micro eyebrow'>An editorial publication by {brand}</p><h2 className='pub-name'>Newstrict<span>.</span></h2></div><p className='pub-sub'>Independent thinking<br />{' '}in an overloaded world<br />{' '}↗</p></div>
      <div className='pub-intro'><h3 className='serif'>News with context.<br /><em>Questions with consequence.</em></h3><p>{newsCopy(districtPages.newstrict.description)}</p></div>
      <EditorialCollection collection='articles' filters preview />
      <Cta href='/newstrict' tone='ghost'>Explore Newstrict</Cta>
    </div></section>

    <section className='programs' id='learn'><div className='wrap'>
      <div className='section-top'><div><p className='micro eyebrow'>Our Programs</p><h2 className='display section-head'>{programHeading === homeSections.programTitle ? <>Invest in the people<br /><em>behind the information.</em></> : programHeading}</h2></div>
        <p className='section-lead'>From first story to the next big chapter. Belajar, bereksperimen, dan berkembang bersama.</p></div>
      <Suspense fallback={loading}><FeaturedPrograms editorial /></Suspense>
      <div className='reference-actions'><Cta href='/programs#books' tone='ghost'>Buku program</Cta><Cta href='#session-request' tone='ghost'>Discovery Sessions</Cta></div>
    </div></section>

    <section className='tools' id='visit'><div className='wrap'>
      <p className='micro eyebrow'>Interactive Tools</p><h2 className='display section-head'>{copy(homeSections.toolsTitle)}</h2>
      <div id='coba-alat'><Suspense fallback={loading}><ToolPreviews /></Suspense></div>
    </div></section>

    <section className='alliance' id='support'><div className='wrap alliance-layout'>
      <div><p className='micro eyebrow'>The Alliance</p><h2 className='display'>{allianceCopy(allianceTitle)}</h2><p>Individu yang bekerja independen tidak harus berkembang sendirian. Aliansi DB dirancang menjadi ruang berbagi pengetahuan, saling menguatkan, dan membuka kolaborasi.</p><Cta href='/alliance'>Explore the Alliance</Cta></div>
      <div className='alliance-card'><h3>Independent voices.<br />Collective strength.</h3>
        <p className='note'>Aliansi Distrik Berisik merupakan konsep jaringan profesional yang lebih luas.</p>
        <ul><li>Creator relations &amp; peer network</li><li>Editorial guidance &amp; learning spaces</li><li>Knowledge and collaboration opportunities</li><li>A shared culture of public responsibility</li></ul>
        <span className='pill'>Founding community • Concept</span>
      </div>
    </div></section>
    <details id='session-request' className='wrap reference-sessions'>
      <summary>Discovery Sessions</summary>
      <Suspense fallback={loading}><SessionSections /></Suspense>
    </details>

    <section className='research' id='field'><div className='wrap'>
      <div className='research-grid'><div><p className='micro eyebrow'>Research &amp; Insights</p><h2 className='display'>Beyond<br /><em>attention.</em></h2><p>{researchCopy(researchQuestion)} Riset DB melihat kualitas informasi, perilaku audiens, dan dampak yang lebih bermakna daripada sekadar views.</p><Cta href='/research' tone='ghost'>Explore our questions</Cta></div>
        <div className='research-visual'><p className='micro'>The question that guides our work ↗</p><div className='giant' data-parallax='30'>After<br />the<br />view?</div><div className='bottom'>{researchAreas.map(area => <span key={area.title}>{researchCopy(area.title)}</span>)}</div></div>
      </div>
      <EditorialCollection collection='publications' title='Publikasi riset' />
    </div></section>

    <section className='legacy' id='lates'><div className='wrap'>
      <p className='micro eyebrow'>Professional services by DB</p>
      <div className='legacy-head'><div className='legacy-brand' aria-hidden='true'>LEGACY<span>.</span></div><div className='legacy-copy'><p className='micro'>Built to last</p><h2 className='serif'>{legacyCopy('Stories have value. Impact takes work.')}</h2><p>{legacyCopy(districtPages.legacy.description)}</p></div></div>
      <div className='legacy-grid'>{legacyServices.map((item) => <article className='legacy-card' key={item.title}><h3>{legacyCopy(item.title)}</h3><p>{legacyCopy(item.description)}</p><a href='/legacy'>Explore service ↗</a></article>)}</div>
      <p className='legacy-disclaimer'>{legacyCopy(legacyIndependence)}</p>
    </div></section>

    <section className='about' id='district-about'><div className='wrap about-grid'>
      <div><p className='micro eyebrow'>About the District</p><h2 className='display'>{copy(homeSections.aboutTitle)}</h2></div>
      <div><p>{copy(homeSections.aboutText)}</p><p><strong>One ecosystem. Many places to grow.</strong></p><ul className='districts'>{districts.map(name => <li className='district' key={name}>{name}</li>)}</ul>
        <p className='note'>Sembilan istilah ini adalah metafora ruang di dalam ekosistem.</p><Cta href='#our-people'>Meet our people</Cta></div>
    </div></section>

    <HomePeople />

    <section className='closing' id='contact'><div className='wrap'>
      <h2 className='display'>Better information.<br /><em>Better-informed</em> societies.</h2>
      <div className='reference-actions'><Cta href='/alliance' tone='light'>Join the District</Cta><Cta href='/support/partnership' tone='ghost'>Collaborate with us</Cta></div>
    </div></section>

    <footer className='footer' id='footer' role='contentinfo'><div className='wrap'>
      <div className='footer-main'><a className='brand' href='#opening'><span className='brand-mark' aria-hidden='true'>DB.</span><span>{brand}<span className='brand-sub'>{footerCopy(FOOTER_MOTTO)}</span></span></a>
        <nav className='footer-links' aria-label='Navigasi footer'>{footer.map(link => <a key={link.path} href={sceneLink(link.path)}>{link.label}</a>)}</nav></div>
      <div className='footer-end'><p>© {brand}</p><div className='footer-links'><a href={'mailto:' + contact.email}>{contact.email}</a>{contact.social.map(link => <a key={link.path} href={link.path}>{link.label}</a>)}{contact.newsletterUrl && <a href={contact.newsletterUrl}>Daftar newsletter</a>}</div></div>
    </div></footer>
  </div>
}
