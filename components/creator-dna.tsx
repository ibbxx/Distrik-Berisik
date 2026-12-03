import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { InkButton } from '@/components/ui/elias-author-hero'
import { dnaQuestions, emptyDnaDraft, restoreDnaDraft, scoreCreatorDna } from '@/content/creator-dna'
import { roles } from '@/content/site'
import type { Role } from '@/content/site'
import { downloadTextFile } from '@/lib/utils'

const storageKey = 'distrik-berisik:creator-dna:v1'
const reflection = 'Gunakan hasil untuk refleksi atas pilihan saat ini. Seleksi anggota berjalan melalui peninjauan aplikasi.'

function readDraft() {
  try {
    return restoreDnaDraft(window.sessionStorage.getItem(storageKey))
  } catch {
    return emptyDnaDraft
  }
}

export default function CreatorDna() {
  const [draft, setDraft] = useState(readDraft)
  const heading = useRef<HTMLHeadingElement>(null)
  const moveFocus = useRef(false)
  const question = dnaQuestions[draft.step]
  const selected = draft.answers[draft.step]

  useEffect(() => {
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(draft))
    } catch {
      // The quiz still works when browser storage is unavailable.
    }
  }, [draft])

  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    heading.current?.focus()
  }, [draft.step])

  function choose(role: Role) {
    setDraft(current => {
      const answers = [...current.answers]
      answers[current.step] = role
      return { ...current, answers }
    })
  }

  function moveTo(step: number) {
    moveFocus.current = true
    setDraft({ ...draft, step })
  }

  function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (selected) moveTo(draft.step + 1)
  }

  function restart() {
    moveFocus.current = true
    setDraft(emptyDnaDraft)
  }

  if (question) {
    return (
      <form className='db-card db-quiz' onSubmit={next} aria-label='Creator DNA'>
        <p className='db-kicker'>Pertanyaan {draft.step + 1} dari {dnaQuestions.length}</p>
        <progress value={draft.step + 1} max={dnaQuestions.length} aria-label='Progres Creator DNA' />
        <h2 id='dna-question' tabIndex={-1} ref={heading}>{question.question}</h2>
        <fieldset aria-labelledby='dna-question'>
          {roles.map(({ name }) => (
            <label key={name} className='db-quiz-option'>
              <input type='radio' name='dna-option' checked={selected === name} onChange={() => choose(name)} />
              {question.options[name]}
            </label>
          ))}
        </fieldset>
        <div className='db-actions'>
          {draft.step > 0 && <InkButton label='Kembali' onClick={() => moveTo(draft.step - 1)} />}
          <InkButton type='submit' label={draft.step === dnaQuestions.length - 1 ? 'Lihat hasil' : 'Lanjutkan'} disabled={!selected} />
          {draft.step > 0 && <button className='db-text-link db-quiz-text-button' type='button' onClick={restart}>Mulai ulang</button>}
        </div>
      </form>
    )
  }

  const { scores, leading } = scoreCreatorDna(draft.answers)
  const result = leading.join(' × ')

  return (
    <section className='db-card db-quiz' aria-labelledby='dna-result'>
      <p className='db-kicker' lang='en'>Your Creator DNA</p>
      <h2 id='dna-result' tabIndex={-1} ref={heading}>{result}</h2>
      <div className='db-quiz-result-block'>
        {roles.filter(role => leading.includes(role.name)).map(role => <p key={role.name}><strong>{role.name}</strong> · {role.description}</p>)}
      </div>
      <dl className='db-quiz-result-block db-dna-scores'>
        {scores.map(({ role, points, percent }) => (
          <div key={role}>
            <dt>{role}</dt>
            <dd><strong>{percent}%</strong> <span className='db-muted'>({points}/{dnaQuestions.length})</span></dd>
            <dd className='db-dna-score-meter' aria-hidden='true'>
              <meter min={0} max={dnaQuestions.length} value={points} />
            </dd>
          </div>
        ))}
      </dl>
      <p className='db-muted'>Persentase dibulatkan untuk tiap peran. {reflection}</p>
      <div className='db-actions'>
        <InkButton label='Unduh hasil' onClick={() => downloadTextFile(
          'creator-dna-distrik-berisik.txt',
          ['Creator DNA · Distrik Berisik', result, '', ...scores.map(({ role, points, percent }) =>
            role + ': ' + percent + '% (' + points + '/' + dnaQuestions.length + ')'
          ), '', reflection].join('\n')
        )} />
        <button className='db-text-link db-quiz-text-button' type='button' onClick={() => moveTo(dnaQuestions.length - 1)}>Ubah jawaban</button>
        <button className='db-text-link db-quiz-text-button' type='button' onClick={restart}>Mulai ulang</button>
      </div>
      <div className='db-actions'>
        <a className='db-text-link db-quiz-text-button' href='/find-your-voice'>Pelajari tiga peran</a>
        <a className='db-text-link db-quiz-text-button' href='/tools/quality-check'>Coba Quality Check</a>
      </div>
    </section>
  )
}
