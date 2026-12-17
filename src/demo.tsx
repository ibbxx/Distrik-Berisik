import { EditableCopy } from '@/components/editable-copy'
import { Fragment, lazy, Suspense, useContext, useState, type ReactNode } from 'react'
import { ArrowDownRight, ArrowRight, ChevronDown, Pause, Play } from 'lucide-react'
import { EditorialCollection } from '@/components/cms-public'
import EditorialPhoto from '@/components/editorial-photo'
import { Masthead } from '@/components/public-chrome'
import { NewstrictStories } from '@/components/newstrict-page'
import brandLogo from '@/assets/distrik-berisik-logo.webp'
import { HomePeople } from '@/components/home-people'
import { FeaturedPrograms } from '@/components/featured-programs'
import { DeferredContent } from '@/components/deferred-content'
import { CollectionControl, ListControls, ListText, TextList, useSiteList } from '@/components/editable-list'
import { cmsText, homePhotoSizes, publicContact } from '@/content/cms'
import { publicPageDirectory } from '@/content/admin-pages'
import { photoPlacement, useCms, useCopy } from '@/content/cms-context'
import { VisualEditing } from '@/content/visual-editing'
import { allianceTitle, heroDescription, researchQuestion } from '@/content/blueprint'
import { districtPages, landingAnchors, legacyPolicy } from '@/content/district'
import { homeHero, homeIntro, homeSections } from '@/content/home'
import { FOOTER_MOTTO } from '@/content/site'

const ToolPreviews = lazy(() => import('@/components/district-sections').then(module => ({ default: module.ToolPreviews })))
const SessionSections = lazy(() => import('@/components/district-sections').then(module => ({ default: module.SessionSections })))
const LegacyJourney = lazy(() => import('@/components/legacy-journey').then(module => ({ default: module.LegacyJourney })))

type Link = { path: string; label: string }

const loading = <p role='status'>Memuat bagian ini…</p>
const roles = [
  { title: 'Creators', role: 'Creator', description: 'Berkarya dengan substansi. Bertumbuh tanpa kehilangan tanggung jawab.' },
  { title: 'Journalists', role: 'Journalist', description: 'Perluas kemampuan bercerita, distribusi, dan koneksi dengan audiens baru.' },
  { title: 'Media', role: 'Media', description: 'Menemukan talenta, memperbarui cara bekerja, dan mengembangkan kolaborasi.' }
]

function AudienceStrip() {
  const editing = useContext(VisualEditing)
  const items = useSiteList('audience')
  const [paused, setPaused] = useState(false)

  return <>{items.length > 0 && <div className='audience-strip' data-paused={editing ? undefined : paused}>
    <div className='audience-track'>
      {(editing ? [false] : [false, true]).map(duplicate => <div
        key={String(duplicate)} className='audience-group' aria-hidden={duplicate || undefined}
      >
        {items.map(item => <Fragment key={item.id}>
          <span>{duplicate ? item.title : <ListText list='audience' item={item} />}</span>
          <span aria-hidden='true'>·</span>
        </Fragment>)}
      </div>)}
    </div>
    {!editing && <button type='button' className='audience-toggle' aria-label={paused ? 'Lanjutkan teks berjalan' : 'Jeda teks berjalan'} onClick={() => setPaused(!paused)}>
      {paused ? <Play size={16} aria-hidden='true' /> : <Pause size={16} aria-hidden='true' />}
    </button>}
  </div>}<ListControls list='audience' /></>
}

function sceneLink(path: string) {
  const section = landingAnchors.get(path)
  return section ? '#' + section : path === '/' ? '#opening' : path
}

function Cta({ href, children, tone = 'terra', down = false }: { href: string; children: ReactNode; tone?: 'terra' | 'light' | 'ghost'; down?: boolean }) {
  const { snapshot } = useCms()
  return <a href={cmsText(snapshot, 'Home', href)} data-edit-link={JSON.stringify(['Home', href])} className={'btn ' + tone}>{children}{down && <ArrowDownRight size={16} aria-hidden />}</a>
}

function HomePageDirectory() {
  const { snapshot, preview } = useCms()
  const [opened, setOpened] = useState(false)

  return <details className='footer-page-directory' onToggle={event => setOpened(event.currentTarget.open)}>
    <summary>Jelajahi semua halaman</summary>
    {opened && <nav aria-label='Direktori halaman publik'>
      <ul>{publicPageDirectory(snapshot, preview).map(({ main, children }) => <li key={main.path}>
        <a href={main.path === '/' ? '#opening' : main.path}>{main.label}</a>
        {children.length > 0 && <ul>{children.map(link => <li key={link.path}><a href={link.path}>{link.label}</a></li>)}</ul>}
      </li>)}</ul>
    </nav>}
  </details>
}

function HomeLegacy() {
  const services = useSiteList('legacy')
  const editing = useContext(VisualEditing)
  const [briefVisited, setBriefVisited] = useState(false)

  return <section className='legacy' id='lates' data-edit-group='LEGACY' aria-labelledby='home-legacy-title'>
    <div className='wrap'>
      <div className='legacy-overview'>
        <header className='legacy-intro'>
          <h2 className='serif' id='home-legacy-title'><EditableCopy group='LEGACY' initial={districtPages.legacy.title} /></h2>
          <p><EditableCopy group='LEGACY' initial={districtPages.legacy.description} /></p>
          <a className='legacy-link' href={districtPages.legacy.path}><EditableCopy group='LEGACY' initial='Explore service ↗' /><ArrowRight size={16} aria-hidden='true' /></a>
        </header>
        <div>
          {services.length > 0 && <ul className='legacy-service-list'>
            {services.map(item => <li key={item.id}>
              <h3><ListText list='legacy' item={item} /></h3>
              <p><ListText list='legacy' item={item} field='description' /></p>
            </li>)}
          </ul>}
          <ListControls list='legacy' />
        </div>
      </div>
      <details className='legacy-brief-disclosure' open={editing || undefined} onToggle={event => {
        if (event.currentTarget.open) setBriefVisited(true)
      }}>
        <summary><EditableCopy group='LEGACY' initial='Susun brief proyek' /><ChevronDown size={18} aria-hidden='true' /></summary>
        {(editing || briefVisited) && <div className='db-legacy-content legacy-brief-panel'>
          <Suspense fallback={loading}><LegacyJourney /></Suspense>
        </div>}
      </details>
      <p className='legacy-disclaimer'><EditableCopy group='LEGACY' initial={legacyPolicy} /></p>
    </div>
  </section>
}

export default function PublicHome({ brand, navigation, footer }: { brand: string; navigation: Link[]; footer: Link[] }) {
  const { snapshot, images } = useCms()
  const copy = useCopy('Home')
  const newsCopy = useCopy('Insights')
  const ecosystemCopy = useCopy('Ekosistem')
  const allianceCopy = useCopy('Alliance')
  const researchCopy = useCopy('Research')
  const footerCopy = useCopy('Footer')
  const pillars = useSiteList('pillars')
  const researchAreas = useSiteList('research-areas')
  const placement = photoPlacement(snapshot.photos['hero-portrait'], images)
  const [failedPoster, setFailedPoster] = useState('')
  const poster = placement && placement.src !== failedPoster ? placement : null
  const contact = publicContact(snapshot.contact)
  const heading = copy(homeHero.headline)

  return <div className='db-reference-home'>
    <Masthead brand={brand} links={navigation} current='/' cta={{ path: '/alliance', label: 'Join the District' }} />

    <section className='hero' id='opening' data-edit-group='Hero Elias|Home'>
      <div className='wrap hero-grid'>
        <div>
          <h1 className='display'><EditableCopy group='Home' initial={homeHero.headline}>{heading === homeHero.headline ? <>Dari suara,<br />menjadi <i>daya.</i></> : heading}</EditableCopy></h1>
          <p className='hero-desc'><EditableCopy group='Hero Elias' initial={heroDescription}>{snapshot.copy['Hero Elias']?.[heroDescription] ?? homeIntro}</EditableCopy></p>
          <div className='hero-ctas'><Cta href='#visit' tone='light'><EditableCopy group="Hero Elias" initial="Find Your Path">{"Find Your Path"}</EditableCopy></Cta><Cta href='#halls' tone='ghost' down><EditableCopy group="Hero Elias" initial="Explore the District">{"Explore the District"}</EditableCopy></Cta></div>
        </div>
        {poster && <figure data-photo-slot='hero-portrait' className='opening-photo'>
          <img src={poster.src} srcSet={poster.srcSet} sizes={homePhotoSizes}
            width={poster?.width ?? 1120} height={poster?.height ?? 630}
            alt={poster?.alt ?? 'Ilustrasi dua kreator berdiskusi di studio rekaman'} fetchPriority='high'
            style={{ objectPosition: poster?.focalPoint?.map(point => point + '%').join(' ') }}
            onError={poster ? () => setFailedPoster(poster.src) : undefined} />
          <div className='opening-photo-label'><strong><EditableCopy group="Hero Elias" initial="Berisi. Berisik. Berdampak.">{"Berisi. Berisik. Berdampak."}</EditableCopy></strong></div>
          {(poster?.caption || poster?.credit || !poster) && <figcaption>{poster ? <>{poster.caption} {poster.creditUrl && poster.credit ? <a href={poster.creditUrl}>{poster.credit}</a> : poster.credit}</> : 'Ilustrasi suasana studio'}</figcaption>}
        </figure>}
        {!poster && <div data-photo-slot='hero-portrait' className='opening-note'>
          <p className='display'><EditableCopy group="Hero Elias" initial="Berisi.">{"Berisi."}</EditableCopy><br /><EditableCopy group="Hero Elias" initial="Berisik.">{"Berisik."}</EditableCopy><br /><i><EditableCopy group="Hero Elias" initial="Berdampak.">{"Berdampak."}</EditableCopy></i></p>
        </div>}
      </div>
    </section>

    <AudienceStrip />

    <section className='intro wrap' id='drawers' data-edit-group='Home'>
      <div className='intro-grid'>
        <div className='intro-text'>
          <p className='micro eyebrow'><EditableCopy group="Home" initial="Our Manifesto">{"Our Manifesto"}</EditableCopy></p><h2 className='big-quote'><EditableCopy group="Home" initial={homeSections.manifestoTitle}>{copy(homeSections.manifestoTitle)}</EditableCopy></h2>
          <div className='intro-copy'><p><EditableCopy group="Home" initial={homeSections.manifestoText}>{copy(homeSections.manifestoText)}</EditableCopy></p><Cta href='/about/manifesto' tone='ghost'><EditableCopy group="Home" initial="Baca manifesto">{"Baca manifesto"}</EditableCopy></Cta></div>
        </div>
        <EditorialPhoto slot='home-story' sizes='(max-width: 400px) calc(100vw - 40px), (max-width: 800px) 90vw, min(45vw, 640px)' />
      </div>
      <div className='role-grid'>{roles.map((role) => <a key={role.role} className='role' href={'/tools?role=' + role.role + '#tools-preview'}>
        <span className='role-num'><EditableCopy group="Home" initial="Who we serve">{"Who we serve"}</EditableCopy></span><h3 className='role-name'><EditableCopy group="Home" initial={role.title} />.</h3><p><EditableCopy group="Home" initial={role.description} /></p><span className='micro'><EditableCopy group="Home" initial="Temukan jalurmu ↗">{"Temukan jalurmu ↗"}</EditableCopy></span>
      </a>)}</div>
    </section>

    <section className='ecosystem' id='halls' data-edit-group='Ekosistem'><div className='wrap ecosystem-layout'>
      <div className='section-top'><div><p className='micro eyebrow'><EditableCopy group="Ekosistem" initial="The Ecosystem">{"The Ecosystem"}</EditableCopy></p><h2 className='display section-head'><EditableCopy group="Home" initial={homeSections.ecosystemTitle}>{copy(homeSections.ecosystemTitle)}</EditableCopy></h2></div><p className='section-lead'><EditableCopy group="Ekosistem" initial={districtPages.ecosystem.description}>{ecosystemCopy(districtPages.ecosystem.description)}</EditableCopy></p></div>
      <div className='pillar-grid'>{pillars.map(pillar => {
        const content = <><h3><ListText list='pillars' item={pillar} /></h3><p><ListText list='pillars' item={pillar} field='description' /></p><span className='ar' aria-hidden='true'>↗</span></>
        return pillar.href ? <a className='pillar' key={pillar.id} href={pillar.href}>{content}</a> : <article className='pillar' key={pillar.id}>{content}</article>
      })}</div>
      <ListControls list='pillars' />
    </div></section>

    <section className='newstrict' id='exhibition' data-edit-group='Insights'><div className='wrap'>
      <div className='pub-banner'><div><p className='micro eyebrow'><EditableCopy group="Insights" initial="An editorial publication by ">{"An editorial publication by "}</EditableCopy>{brand}</p><h2 className='pub-name'><EditableCopy group="Insights" initial="Newstrict">{"Newstrict"}</EditableCopy><span>.</span></h2></div></div>
      <div className='pub-intro'><p><EditableCopy group="Insights" initial={districtPages.newstrict.description}>{newsCopy(districtPages.newstrict.description)}</EditableCopy></p></div>
      <NewstrictStories preview />
      <Cta href='/newstrict' tone='ghost'><EditableCopy group="Insights" initial="Explore Newstrict">{"Explore Newstrict"}</EditableCopy></Cta>
    </div></section>

    <section className='programs' id='learn' data-edit-group='Programs|Detail Program'><div className='wrap'>
      <div className='section-top'><div><p className='micro eyebrow'><EditableCopy group="Programs" initial="Our Programs">{"Our Programs"}</EditableCopy></p><h2 className='display section-head'><EditableCopy group="Home" initial={homeSections.programTitle} /></h2></div>
        <p className='section-lead'><EditableCopy group="Programs" initial="From first story to the next big chapter. Belajar, bereksperimen, dan berkembang bersama.">{"From first story to the next big chapter. Belajar, bereksperimen, dan berkembang bersama."}</EditableCopy></p></div>
      <FeaturedPrograms editorial />
      <div className='reference-actions'><Cta href='/programs#books' tone='ghost'><EditableCopy group="Programs" initial="Buku program">{"Buku program"}</EditableCopy></Cta><Cta href='#session-request' tone='ghost'><EditableCopy group="Programs" initial="Discovery Sessions">{"Discovery Sessions"}</EditableCopy></Cta></div>
    </div></section>

    <section className='tools' id='visit' data-edit-group='Tools'><div className='wrap'>
      <p className='micro eyebrow'><EditableCopy group="Tools" initial="Interactive Tools">{"Interactive Tools"}</EditableCopy></p><h2 className='display section-head'><EditableCopy group="Home" initial={homeSections.toolsTitle}>{copy(homeSections.toolsTitle)}</EditableCopy></h2>
      <div id='coba-alat'><DeferredContent fallback={loading}><ToolPreviews /></DeferredContent></div>
    </div></section>

    <section className='alliance' id='support' data-edit-group='Alliance'><div className='wrap alliance-layout'>
      <div><p className='micro eyebrow'><EditableCopy group="Alliance" initial="The Alliance">{"The Alliance"}</EditableCopy></p><h2 className='display'><EditableCopy group="Alliance" initial={allianceTitle}>{allianceCopy(allianceTitle)}</EditableCopy></h2><p><EditableCopy group="Alliance" initial="Individu yang bekerja independen tidak harus berkembang sendirian. Aliansi DB dirancang menjadi ruang berbagi pengetahuan, saling menguatkan, dan membuka kolaborasi.">{"Individu yang bekerja independen tidak harus berkembang sendirian. Aliansi DB dirancang menjadi ruang berbagi pengetahuan, saling menguatkan, dan membuka kolaborasi."}</EditableCopy></p><Cta href='/alliance'><EditableCopy group="Alliance" initial="Explore the Alliance">{"Explore the Alliance"}</EditableCopy></Cta></div>
      <div className='alliance-card'><h3><EditableCopy group="Alliance" initial="Independent voices.">{"Kegiatan Alliance"}</EditableCopy></h3>
        <p className='note'><EditableCopy group="Alliance" initial="Aliansi Distrik Berisik merupakan konsep jaringan profesional yang lebih luas. INCA adalah identitas aliansi kreator yang sebelumnya telah dikembangkan.">{"Aliansi Distrik Berisik merupakan konsep jaringan profesional yang lebih luas. INCA adalah identitas aliansi kreator yang sebelumnya telah dikembangkan."}</EditableCopy></p>
        <TextList list='alliance-services' />
      </div>
    </div></section>
    <details id='session-request' className='wrap reference-sessions'>
      <summary><EditableCopy group="Home" initial="Discovery Sessions">{"Discovery Sessions"}</EditableCopy></summary>
      <DeferredContent fallback={loading}><SessionSections /></DeferredContent>
    </details>

    <section className='research' id='field' data-edit-group='Research'><div className='wrap'>
      <div className='research-grid'><div><p className='micro eyebrow'><EditableCopy group="Research" initial="Research & Insights">{"Research & Insights"}</EditableCopy></p><h2 className='display'><EditableCopy group="Research" initial="Beyond">{"Beyond"}</EditableCopy><br /><em><EditableCopy group="Research" initial="attention.">{"attention."}</EditableCopy></em></h2><p><EditableCopy group="Research" initial={researchQuestion}>{researchCopy(researchQuestion)}</EditableCopy><EditableCopy group="Research" initial=" Riset DB melihat kualitas informasi, perilaku audiens, dan dampak yang lebih bermakna daripada sekadar views.">{" Riset DB melihat kualitas informasi, perilaku audiens, dan dampak yang lebih bermakna daripada sekadar views."}</EditableCopy></p><Cta href='/research' tone='ghost'><EditableCopy group="Research" initial="Explore our questions">{"Explore our questions"}</EditableCopy></Cta></div>
        <div className='research-visual'><p className='micro'><EditableCopy group="Research" initial="The question that guides our work ↗">{"The question that guides our work ↗"}</EditableCopy></p><div className='giant'><EditableCopy group="Research" initial="After">{"After"}</EditableCopy><br /><EditableCopy group="Research" initial="the">{"the"}</EditableCopy><br /><EditableCopy group="Research" initial="view?">{"view?"}</EditableCopy></div><div className='bottom'>{researchAreas.map(area => <span key={area.id}><ListText list='research-areas' item={area} /></span>)}</div><ListControls list='research-areas' /></div>
      </div>
      <CollectionControl collection='publications' />
      <EditorialCollection collection='publications' title='Publikasi riset' />
    </div></section>

    <HomeLegacy />

    <section className='about' id='district-about' data-edit-group='About'><div className='wrap about-grid'>
      <div><p className='micro eyebrow'><EditableCopy group="About" initial="About the District">{"About the District"}</EditableCopy></p><h2 className='display'><EditableCopy group="Home" initial={homeSections.aboutTitle}>{copy(homeSections.aboutTitle)}</EditableCopy></h2></div>
      <div><p><EditableCopy group="Home" initial={'Distrik Berisik dibangun dari keyakinan bahwa suara yang berisi dapat menggerakkan perubahan. Kami tidak ingin hanya menambah kebisingan. Kami ingin mempertemukan manusia, meningkatkan kapasitas, dan menjaga kualitas informasi.'}>{copy('Distrik Berisik dibangun dari keyakinan bahwa suara yang berisi dapat menggerakkan perubahan. Kami tidak ingin hanya menambah kebisingan. Kami ingin mempertemukan manusia, meningkatkan kapasitas, dan menjaga kualitas informasi.')}</EditableCopy></p><TextList list='spaces' className='districts' />
        <Cta href='#our-people'><EditableCopy group="About" initial="Meet our people">{"Meet our people"}</EditableCopy></Cta></div>
    </div></section>

    <HomePeople home />

    <section className='closing' id='contact' data-edit-group='Contact'><div className='wrap'>
      <h2 className='display'><EditableCopy group='Contact' initial='Better information.' /></h2>
      <div className='reference-actions'><Cta href='/alliance' tone='light'><EditableCopy group="Contact" initial="Join the District">{"Join the District"}</EditableCopy></Cta><Cta href='/support/partnership' tone='ghost'><EditableCopy group="Contact" initial="Collaborate with us">{"Collaborate with us"}</EditableCopy></Cta><Cta href='/support' tone='ghost'><EditableCopy group='Contact' initial='Dukung Distrik Berisik' /></Cta></div>
    </div></section>

    <footer className='footer' id='footer' role='contentinfo'><div className='wrap'>
      <div className='footer-main'><a className='brand' href='#opening'>
        <span className='footer-wordmark'><img className='public-brand-logo' src={brandLogo} alt={brand} width={384} height={384} loading='lazy' /></span>
        <span className='brand-sub'><EditableCopy group="Footer" initial={FOOTER_MOTTO}>{footerCopy(FOOTER_MOTTO)}</EditableCopy></span>
      </a>
        <nav className='footer-links' aria-label='Navigasi footer'>{footer.map(link => <a key={link.path} href={sceneLink(link.path)}>{link.label}</a>)}</nav></div>
      <HomePageDirectory />
      <div className='footer-end'><p>© {brand}</p><div className='footer-links'><a href='/contact#kirim-pesan'><EditableCopy group='Contact' initial='Hubungi kami' /></a>{contact.social.map(link => <a key={link.path} href={link.path}>{link.label}</a>)}{contact.newsletterUrl && <a href='/contact?topik=Newsletter#kirim-pesan'><EditableCopy group="Home" initial="Daftar newsletter">{"Daftar newsletter"}</EditableCopy></a>}</div></div>
    </div></footer>
  </div>
}
