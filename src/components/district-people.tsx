import { useCopy } from '@/content/cms-context'
import { districtPages, peopleText } from '@/content/district'

export function PeopleContent() {
  const copy = useCopy('Our People')
  return <>
    <section className='db-reading'>
      <h2>{copy(peopleText.teamTitle)}</h2>
      <p>{copy(peopleText.teamDescription)}</p>
    </section>
    <section className='db-reading'>
      <h2>{copy(peopleText.governanceTitle)}</h2>
      <p>{copy(peopleText.governanceDescription)}</p>
      <a className='db-text-link' href='/contact'>Hubungi tim</a>
    </section>
  </>
}

export function VoicesContent() {
  const copy = useCopy('100 Voices')
  return <>
    <p className='db-prose'>{copy(districtPages.voices100.description)}</p>
    <a className='db-text-link' href='/alliance'>Kenali Alliance</a>
  </>
}
