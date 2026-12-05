import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { useCms, useCopy } from '@/content/cms-context'
import { heroDescription } from '@/content/blueprint'
import { FOOTER_MOTTO } from '@/content/site'

const groups = [
  { title: 'Belajar', links: [
    ['Program', '/programs', 'Pelatihan, fellowship, dan pertukaran media'],
    ['Tools', '/tools', 'Panduan dan alat untuk kerja editorial'],
    ['Find Your Path', '/tools/find-your-path', 'Temukan langkah sesuai peranmu'],
  ] },
  { title: 'Terhubung', links: [
    ['Ekosistem', '/ecosystem', 'Empat pilar Distrik Berisik'],
    ['Alliance', '/alliance', 'Jejaring kreator, jurnalis, dan media'],
    ['Our People', '/people', 'Tim dan rancangan council'],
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
  const { snapshot } = useCms()
  const copy = useCopy('Home')
  const footerCopy = useCopy('Footer')
  const description = snapshot.copy['Hero Elias']?.[heroDescription] ??
    'Ruang belajar dan berkolaborasi bagi kreator, jurnalis, dan media.'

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
      <div className='db-home-poster'>
        <span className='db-home-poster-mark' aria-hidden='true'>DB.</span>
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
  </>
}
