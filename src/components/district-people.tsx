import { districtPages } from '@/content/district'

export function PeopleContent() {
  return <>
    <section className='db-reading'>
      <h2>Tim Distrik Berisik</h2>
      <p>Tim Distrik Berisik mengembangkan program, riset, dan jejaring untuk memperkuat praktik informasi publik.</p>
    </section>
    <section className='db-reading'>
      <h2>Kolaborasi dan tata kelola</h2>
      <p>Keputusan editorial berada di tangan redaksi. Distrik Berisik membangun kerja sama dengan kreator, jurnalis, dan organisasi media dengan menghormati independensi editorial.</p>
      <a className='db-text-link' href='/contact'>Hubungi tim</a>
    </section>
  </>
}

export function VoicesContent() {
  return <>
    <p className='db-prose'>{districtPages.voices100.description}</p>
    <a className='db-text-link' href='/alliance'>Kenali Alliance</a>
  </>
}
