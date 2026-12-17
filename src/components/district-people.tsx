import { EditableCopy } from '@/components/editable-copy'
import { useCopy } from '@/content/cms-context'
import { HomePeople, VoicesOverview } from './home-people'
import { peopleText } from '@/content/district'

export function PeopleContent() {
  const copy = useCopy('Our People')
  return <>
    <div className='db-reference-home db-people-interior'><HomePeople /></div>
    <section className='db-reading'>
      <h2><EditableCopy group="Our People" initial={peopleText.teamTitle}>{copy(peopleText.teamTitle)}</EditableCopy></h2>
      <p><EditableCopy group="Our People" initial={peopleText.teamDescription}>{copy(peopleText.teamDescription)}</EditableCopy></p>
    </section>
    <section className='db-reading'>
      <h2><EditableCopy group="Our People" initial={peopleText.governanceTitle}>{copy(peopleText.governanceTitle)}</EditableCopy></h2>
      <p><EditableCopy group="Our People" initial={peopleText.governanceDescription}>{copy(peopleText.governanceDescription)}</EditableCopy></p>
      <a className='db-text-link' href='/contact'><EditableCopy group="Our People" initial="Hubungi tim">{"Hubungi tim"}</EditableCopy></a>
    </section>
  </>
}

export function VoicesContent() {
  return <div className='db-reference-home db-people-interior'><VoicesOverview /></div>
}
