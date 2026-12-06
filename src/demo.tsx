import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { photoPlacement, useCms, useCopy } from '@/content/cms-context'
import { homeIntro } from '@/content/home'
import { heroDescription } from '@/content/blueprint'
import { FOOTER_MOTTO } from '@/content/site'
import EditorialPhoto from '@/components/editorial-photo'

const groups = [
  { title: 'Belajar', links: [
    ['Program', '/programs', 'Pelatihan, fellowship, dan pertukaran media'],
    ['Tools', '/tools', 'Panduan dan alat untuk kerja editorial'],
    ['Find Your Path', '/tools/find-your-path', 'Temukan langkah sesuai peranmu'],
  ] },
  { title: 'Terhubung', links: [
    ['Ekosistem', '/ecosystem', 'Empat pilar Distrik Berisik'],
    ['Alliance', '/alliance', 'Jejaring kreator, jurnalis, dan media'],
    ['Our People', '/people', 'Tim dan tata kelola Distrik Berisik'],
    ['100 Voices', '/100-voices', 'Visi komunitas perintis'],
  ] },
  { title: 'Baca dan riset', links: [
    ['Newstrict', '/newstrict', 'Artikel, perspektif, dan verifikasi'],
    ['Riset', '/research', 'Kualitas informasi dan dampak setelah atensi'],
  ] },
  { title: 'Tentang dan kerja sama', links: [
    ['Tentang DB', '/about', 'Manifesto dan alasan kami hadir'],
    ['LEGACY', '/legacy', 'Layanan editorial dan kolaborasi'],
    ['Kontak', '/contact', 'Hubungi Distrik Berisik'],
  ] },
]

export default function PublicHome({ brand }: { brand: string }) {
  const { snapshot, images } = useCms()
  const [failedPoster, setFailedPoster] = useState('')
  const poster = photoPlacement(snapshot.photos['hero-portrait'], images)
  const showPoster = Boolean(poster && poster.src !== failedPoster)
  const copy = useCopy('Home')
  const footerCopy = useCopy('Footer')
  const description = snapshot.copy['Hero Elias']?.[heroDescription] ?? homeIntro

  return <>
    <header className='db-home-hero'>
      <div className='db-home-hero-copy'>
        <h1>{brand}</h1>
        <p>{description}</p>
        <div className='db-home-hero-actions'>
          <a href='#jelajahi'>Jelajahi distrik<ArrowDown aria-hidden size={18} /></a>
          <a href='/tools/find-your-path'>Find Your Path<ArrowUpRight aria-hidden size={18} /></a>
        </div>
      </div>
      <div className='db-home-poster' data-custom-image={showPoster || undefined}>
        {showPoster && poster
          ? <img src={poster.src} srcSet={poster.srcSet} sizes='(min-width: 780px) 475px, 100vw' alt={poster.alt}
            style={{ objectPosition: poster.focalPoint?.map(value => value + '%').join(' ') }}
            onError={() => setFailedPoster(poster.src)} />
          : <span className='db-home-poster-mark' aria-hidden='true'>DB.</span>}
        <p>{footerCopy(FOOTER_MOTTO)}</p>
      </div>
    </header>
    <nav id='jelajahi' className='db-directory' aria-label='Jelajahi Distrik Berisik'>
      {groups.map(group => <section className='db-directory-group' key={group.title}>
        <h2>{copy(group.title)}</h2>
        <ul className='db-public-list'>
          {group.links.map(([label, href, description]) => <li key={href}>
            <a className='db-directory-link' href={href}>
              <span>{copy(label)}<small>{copy(description)}</small></span>
              <ArrowUpRight aria-hidden size={18} />
            </a>
          </li>)}
        </ul>
      </section>)}
    </nav>
    {snapshot.photos['home-story'] && <div className='db-home-documentation'><EditorialPhoto slot='home-story' /></div>}
  </>
}
