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
      <h2>{copy("Video viral, lokasi dan tanggal belum jelas")}</h2>
      <p>{copy("Sebuah video unggahan ulang diklaim memperlihatkan jembatan kota runtuh pagi ini. Unggahan tidak mencantumkan lokasi atau tanggal.")}</p>
      <fieldset>
        <legend ref={question} tabIndex={-1}>{copy("Apa tindakan pertama Anda sebelum publikasi?")}</legend>
        {decisions.map(({ label }, index) => (
          <label className='db-quiz-option' key={copy(label)}>
            <input
              type='radio'
              name='editorial-decision'
              checked={selected === index}
              onChange={() => { setSelected(index); setReviewed(false) }}
            />
            {copy(label)}
          </label>
        ))}
      </fieldset>
      <div className='db-actions'>
        <ActionButton type='submit' label={copy("Lihat umpan balik")} disabled={selected === null || reviewed} />
      </div>
      {response && (
        <div className='db-quiz-result-block'>
          <h3 ref={feedbackHeading} tabIndex={-1} aria-describedby='editorial-feedback'>{copy("Umpan balik")}</h3>
          <p id='editorial-feedback'>{copy(response.feedback)}</p>
          <div className='db-actions'>
            <ActionButton href={copy("/tools/quality-check")} label={copy("Lanjut ke Quality Check")} />
            <button type='button' className='db-text-link db-quiz-text-button' onClick={retry}>{copy("Coba lagi")}</button>
          </div>
        </div>
      )}
    </form>
  )
}
