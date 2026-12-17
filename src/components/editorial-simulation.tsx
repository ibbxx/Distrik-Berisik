import { EditableCopy } from '@/components/editable-copy'
import { simulationDecisions as decisions } from '@/content/cms-presentation'
import { useCopy } from '@/content/cms-context'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ActionButton } from '@/components/ui/action-button'

export default function EditorialSimulation() {
  const copy = useCopy("Simulasi Editorial")
  const [selected, setSelected] = useState<number | null>(null)
  const [reviewed, setReviewed] = useState(false)
  const question = useRef<HTMLLegendElement>(null)
  const feedbackHeading = useRef<HTMLHeadingElement>(null)
  const response = reviewed && selected !== null ? decisions[selected] : undefined

  useEffect(() => {
    if (reviewed) feedbackHeading.current?.focus()
  }, [reviewed])

  function checkDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (selected !== null) setReviewed(true)
  }

  function retry() {
    setSelected(null)
    setReviewed(false)
    question.current?.focus()
  }

  return (
    <form className='db-card db-quiz' onSubmit={checkDecision} aria-label={copy("Simulasi editorial")}>
      <h2><EditableCopy group="Simulasi Editorial" initial={"Video viral, lokasi dan tanggal belum jelas"}>{copy("Video viral, lokasi dan tanggal belum jelas")}</EditableCopy></h2>
      <p><EditableCopy group="Simulasi Editorial" initial={"Sebuah video unggahan ulang diklaim memperlihatkan jembatan kota runtuh pagi ini. Unggahan tidak mencantumkan lokasi atau tanggal."}>{copy("Sebuah video unggahan ulang diklaim memperlihatkan jembatan kota runtuh pagi ini. Unggahan tidak mencantumkan lokasi atau tanggal.")}</EditableCopy></p>
      <fieldset>
        <legend ref={question} tabIndex={-1}><EditableCopy group="Simulasi Editorial" initial={"Apa tindakan pertama Anda sebelum publikasi?"}>{copy("Apa tindakan pertama Anda sebelum publikasi?")}</EditableCopy></legend>
        {decisions.map(({ label }, index) => (
          <label className='db-quiz-option' key={copy(label)}>
            <input
              type='radio'
              name='editorial-decision'
              checked={selected === index}
              onChange={() => { setSelected(index); setReviewed(false) }}
            />
            <EditableCopy group="Simulasi Editorial" initial={label}>{copy(label)}</EditableCopy>
          </label>
        ))}
      </fieldset>
      <div className='db-actions'>
        <ActionButton type='submit' label={copy("Lihat umpan balik")} disabled={selected === null || reviewed} />
      </div>
      {response && (
        <div className='db-quiz-result-block'>
          <h3 ref={feedbackHeading} tabIndex={-1} aria-describedby='editorial-feedback'><EditableCopy group="Simulasi Editorial" initial={"Umpan balik"}>{copy("Umpan balik")}</EditableCopy></h3>
          <p id='editorial-feedback'><EditableCopy group="Simulasi Editorial" initial={response.feedback}>{copy(response.feedback)}</EditableCopy></p>
          <div className='db-actions'>
            <ActionButton href={copy("/tools/quality-check")} label={copy("Lanjut ke Quality Check")} />
            <button type='button' className='db-text-link db-quiz-text-button' onClick={retry}><EditableCopy group="Simulasi Editorial" initial={"Coba lagi"}>{copy("Coba lagi")}</EditableCopy></button>
          </div>
        </div>
      )}
    </form>
  )
}
