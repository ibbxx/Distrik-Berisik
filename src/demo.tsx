import { ArrowUpRight, Compass, GraduationCap, Handshake, Newspaper } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { photoPlacement, useCms, useCopy } from '@/content/cms-context'
import { homeHero, homeIntro, homeSections } from '@/content/home'
import { allianceTitle, heroDescription, researchQuestion, segments } from '@/content/blueprint'
import { districtPages, ecosystemPillars, legacyServices, legacyIndependence, peopleText } from '@/content/district'
import { FOOTER_MOTTO } from '@/content/site'
import EditorialPhoto from '@/components/editorial-photo'
import { EditorialCollection } from '@/components/cms-public'
import type { PathRole } from '@/components/district-sections'
import studioIllustration from './assets/db-studio.webp'

const FeaturedPrograms = lazy(() => import('@/components/district-sections').then(module => ({ default: module.FeaturedPrograms })))
const HomeTools = lazy(() => import('@/components/district-sections').then(module => ({ default: module.HomeTools })))

const pillarIcons = [Compass, GraduationCap, Newspaper, Handshake]

export default function PublicHome({ brand }: { brand: string }) {
  const { snapshot, images } = useCms()
  const [failedPoster, setFailedPoster] = useState('')
  const [role, setRole] = useState<PathRole | ''>('')
  const [need, setNeed] = useState('')
  const [showVoices, setShowVoices] = useState(false)
  const poster = photoPlacement(snapshot.photos['hero-portrait'], images)
  const showPoster = Boolean(poster && poster.src !== failedPoster)
  const copy = useCopy('Home')
  const ecosystemCopy = useCopy('Ekosistem')
  const allianceCopy = useCopy('Alliance')
  const researchCopy = useCopy('Research')
  const legacyCopy = useCopy('LEGACY')
  const peopleCopy = useCopy('Our People')
  const voicesCopy = useCopy('100 Voices')
  const footerCopy = useCopy('Footer')
  const description = snapshot.copy['Hero Elias']?.[heroDescription] ?? homeIntro
  const headline = copy(homeHero.headline)

  function selectRole(value: PathRole) {
    if (value !== role) setNeed('')
    setRole(value)
  }

  return <>
    <header className='db-home-hero'>
      <div className='db-container db-home-hero-layout'>
        <div className='db-home-hero-copy'>
          <p className='db-micro'>{copy(homeHero.kicker)}</p>
          <h1>{headline === homeHero.headline ? <>{homeHero.headlineLead}<br /><em>{homeHero.headlineAccent}</em></> : headline}</h1>
          <p className='db-home-dek'>{description}</p>
          <div className='db-home-hero-actions'>
            <a href='/tools/find-your-path'>{copy(homeHero.pathAction)}<ArrowUpRight aria-hidden size={18} /></a>
            <a href='/tools/creator-dna'>{copy(homeHero.dnaAction)}<ArrowUpRight aria-hidden size={18} /></a>
          </div>
          <nav className='db-home-pillar-links' aria-label='Jalur utama'>
            <a href='/programs'>Belajar</a><a href='/alliance'>Terhubung</a><a href='/newstrict'>Baca Newstrict</a>
          </nav>
        </div>
        <figure className='db-home-studio'>
          <div className='db-home-studio-label db-micro'>Studio {brand}</div>
          {showPoster && poster
            ? <img src={poster.src} srcSet={poster.srcSet} sizes='(min-width: 960px) 520px, 100vw' alt={poster.alt}
              style={{ objectPosition: poster.focalPoint?.map(value => value + '%').join(' ') }}
              onError={() => setFailedPoster(poster.src)} />
            : <img src={studioIllustration} alt='Ilustrasi dua kreator bekerja di studio rekaman' />}
          <figcaption><strong>{footerCopy(FOOTER_MOTTO)}</strong>{!showPoster && <span>Ilustrasi studio</span>}</figcaption>
        </figure>
      </div>
    </header>

    <section className='db-home-band db-home-manifesto' id='jelajahi'>
      <div className='db-container'>
        <header className='db-home-band-heading'><div><p className='db-micro'>Manifesto</p><h2>{copy(homeSections.manifestoTitle)}</h2></div>
          <div><p>{copy(homeSections.manifestoText)}</p><a className='db-home-link' href='/about/manifesto'>Baca manifesto <ArrowUpRight size={16} aria-hidden /></a></div>
        </header>
        <ul className='db-home-modules'>
          {segments.map(segment => <li key={segment.title}><a href='#jalur-beranda' onClick={() => selectRole(segment.title)}>
            <h3>{copy(segment.title)}</h3><p>{copy(segment.description)}</p>
            <span className='db-home-link'>Temukan jalur {segment.title}<ArrowUpRight size={16} aria-hidden /></span>
          </a></li>)}
        </ul>
      </div>
    </section>

    <section className='db-home-band' aria-labelledby='homepage-ecosystem'>
      <div className='db-container'>
        <header className='db-home-band-heading'><div><p className='db-micro'>Ekosistem</p><h2 id='homepage-ecosystem'>{copy(homeSections.ecosystemTitle)}</h2></div>
          <p>{copy(homeSections.ecosystemText)}</p>
        </header>
        <ul className='db-home-modules db-home-modules-four'>
          {ecosystemPillars.map((pillar, index) => {
            const Icon = pillarIcons[index]
            return <li key={pillar.path}><a href={pillar.path}><Icon size={24} aria-hidden /><h3>{ecosystemCopy(pillar.title)}</h3>
              <p>{ecosystemCopy(pillar.description)}</p><span className='db-home-link'>Jelajahi <ArrowUpRight size={16} aria-hidden /></span>
            </a></li>
          })}
        </ul>
      </div>
    </section>

    <section className='db-home-band db-home-news' aria-labelledby='homepage-newstrict'>
      <div className='db-container'>
        <header className='db-home-band-heading'>
          <div><p className='db-micro'>Ruang editorial Distrik Berisik</p><h2 id='homepage-newstrict'>Newstrict<span>.</span></h2></div>
          <div><p>News with context. Questions with consequence.</p><a className='db-home-link' href='/newstrict'>Buka Newstrict <ArrowUpRight size={16} aria-hidden /></a></div>
        </header>
        <EditorialCollection collection='articles' filters preview />
      </div>
    </section>

    <section className='db-home-band'>
      <div className='db-container'>
        <header className='db-home-band-heading'>
          <div><p className='db-micro'>Program</p><h2>{copy(homeSections.programTitle)}</h2></div>
          <a className='db-home-link' href='/programs'>Lihat seluruh program <ArrowUpRight size={16} aria-hidden /></a>
        </header>
        <Suspense fallback={null}><FeaturedPrograms /></Suspense>
      </div>
    </section>

    <section className='db-home-band db-home-manifesto' id='jalur-beranda' tabIndex={-1}>
      <div className='db-container'>
        <header className='db-home-band-heading'>
          <div><p className='db-micro'>Alat interaktif</p><h2>{copy(homeSections.toolsTitle)}</h2></div>
          <a className='db-home-link' href='/tools'>Buka semua alat <ArrowUpRight size={16} aria-hidden /></a>
        </header>
        <Suspense fallback={null}><HomeTools role={role} need={need} onRole={selectRole} onNeed={setNeed} /></Suspense>
      </div>
    </section>

    <section className='db-home-band'>
      <div className='db-container db-home-partnership'>
        <article><p className='db-micro'>Alliance</p><h2>{allianceCopy(allianceTitle)}</h2>
          <p>Jejaring kreator, jurnalis, dan organisasi media untuk belajar dan berkolaborasi.</p>
          <a className='db-home-link' href='/alliance'>Kenali Alliance <ArrowUpRight size={16} aria-hidden /></a>
        </article>
        <article><p className='db-micro'>Riset</p><h2>Beyond attention.</h2><p>{researchCopy(researchQuestion)}</p>
          <a className='db-home-link' href='/research/beyond-attention'>Baca fokus riset <ArrowUpRight size={16} aria-hidden /></a>
        </article>
      </div>
    </section>

    <section className='db-home-band db-home-manifesto'>
      <div className='db-container'>
        <header className='db-home-band-heading'>
          <div><p className='db-micro'>LEGACY</p><h2>{legacyCopy('Stories have value. Impact takes work.')}</h2></div>
          <div><p>{legacyCopy(legacyIndependence)}</p><a className='db-home-link' href='/legacy'>Lihat layanan <ArrowUpRight size={16} aria-hidden /></a></div>
        </header>
        <ul className='db-home-modules'>{legacyServices.map(service => <li key={service.title}><a href='/legacy'>
          <h3>{legacyCopy(service.title)}</h3><p>{legacyCopy(service.description)}</p>
        </a></li>)}</ul>
      </div>
    </section>

    <section className='db-home-band'>
      <div className='db-container'>
        <header className='db-home-band-heading'>
          <div><p className='db-micro'>Our People</p><h2>{copy(homeSections.peopleTitle)}</h2></div>
        </header>
        <div className='db-rubric-filters' role='group' aria-label='Jelajahi Our People'>
          <button type='button' aria-pressed={!showVoices} onClick={() => setShowVoices(false)}>Councils</button>
          <button type='button' aria-pressed={showVoices} onClick={() => setShowVoices(true)}>100 Voices</button>
        </div>
        <div className='db-home-partnership' aria-live='polite'>
          {showVoices ? <article><h3>{voicesCopy(districtPages.voices100.title)}</h3><p>{voicesCopy(districtPages.voices100.description)}</p>
            <a className='db-home-link' href='/100-voices'>Jelajahi visi 100 Voices <ArrowUpRight size={16} aria-hidden /></a>
          </article> : <article><h3>{peopleCopy(peopleText.governanceTitle)}</h3><p>{peopleCopy(peopleText.governanceDescription)}</p>
            <a className='db-home-link' href='/people'>Kenali tim <ArrowUpRight size={16} aria-hidden /></a>
          </article>}
        </div>
      </div>
    </section>

    {snapshot.photos['home-story'] && <div className='db-home-band'><div className='db-container db-editorial'><EditorialPhoto slot='home-story' /></div></div>}
    <section className='db-home-band db-home-manifesto'>
      <div className='db-container db-home-band-heading'>
        <div><p className='db-micro'>Tentang DB</p><h2>{copy(homeSections.aboutTitle)}</h2></div>
        <div><p>{copy(homeSections.aboutText)}</p><a className='db-home-link' href='/about'>Kenali Distrik Berisik <ArrowUpRight size={16} aria-hidden /></a></div>
      </div>
    </section>
    <section className='db-home-band db-home-support'>
      <div className='db-container db-home-band-heading'>
        <div><h2>{copy(homeSections.supportTitle)}</h2><p>{copy(homeSections.supportText)}</p></div>
        <div className='db-actions'>
          <a className='db-home-link' href='/support/funding'>Dukung misi <ArrowUpRight size={16} aria-hidden /></a>
          <a className='db-home-link' href='/support/partnership'>Jadi mitra <ArrowUpRight size={16} aria-hidden /></a>
        </div>
      </div>
    </section>
  </>
}
