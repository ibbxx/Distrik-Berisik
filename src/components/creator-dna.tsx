import { useCopy } from '@/content/cms-context'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ActionButton } from '@/components/ui/action-button'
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
  const copy = useCopy("Creator DNA")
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
      <form className='db-card db-quiz' onSubmit={next} aria-label={copy("Creator DNA")}>
        <p className='db-kicker'>{copy("Pertanyaan ")}{draft.step + 1}{copy(" dari ")}{dnaQuestions.length}</p>
        <progress value={draft.step + 1} max={dnaQuestions.length} aria-label={copy("Progres Creator DNA")} />
        <h2 id='dna-question' tabIndex={-1} ref={heading}>{copy(question.question)}</h2>
        <fieldset aria-labelledby='dna-question'>
          {roles.map(({ name }) => (
            <label key={name} className='db-quiz-option'>
              <input type='radio' name='dna-option' checked={selected === name} onChange={() => choose(name)} />
              {question.options[name]}
            </label>
          ))}
        </fieldset>
        <div className='db-actions'>
          {draft.step > 0 && <ActionButton label={copy("Kembali")} onClick={() => moveTo(draft.step - 1)} />}
          <ActionButton type='submit' label={draft.step === dnaQuestions.length - 1 ? copy("Lihat hasil") : copy("Lanjutkan")} disabled={!selected} />
          {draft.step > 0 && <button className='db-text-link db-quiz-text-button' type='button' onClick={restart}>{copy("Mulai ulang")}</button>}
        </div>
      </form>
    )
  }

  const { scores, leading } = scoreCreatorDna(draft.answers)
  const result = leading.map(copy).join(' × ')

  return (
    <div className='db-dna-result-layout'>
      <section className='db-card db-quiz' aria-labelledby='dna-result'>
        <p className='db-kicker' lang='en'>{copy("Your Creator DNA")}</p>
        <h2 id='dna-result' tabIndex={-1} ref={heading}>{result}</h2>
        <div className='db-quiz-result-block'>
          {roles.filter(role => leading.includes(role.name)).map(role => <p key={role.name}><strong>{copy(role.name)}</strong> · {role.description}</p>)}
        </div>
        <dl className='db-quiz-result-block db-dna-scores'>
          {scores.map(({ role, points, percent }) => (
            <div key={role}>
              <dt>{copy(role)}</dt>
              <dd><strong>{percent}%</strong> <span className='db-muted'>({points}/{dnaQuestions.length})</span></dd>
              <dd className='db-dna-score-meter' aria-hidden='true'>
                <meter min={0} max={dnaQuestions.length} value={points} />
              </dd>
            </div>
          ))}
        </dl>
        <p className='db-muted'>{copy("Persentase dibulatkan untuk tiap peran. ")}{copy(reflection)}</p>
        <div className='db-actions'>
          <ActionButton label={copy("Unduh hasil")} onClick={() => downloadTextFile(
            'creator-dna-distrik-berisik.txt',
            [copy('Creator DNA · Distrik Berisik'), result, '', ...scores.map(({ role, points, percent }) =>
              copy(role) + ': ' + percent + '% (' + points + '/' + dnaQuestions.length + ')'
            ), '', copy(reflection)].join('\n')
          )} />
          <button className='db-text-link db-quiz-text-button' type='button' onClick={() => moveTo(dnaQuestions.length - 1)}>{copy("Ubah jawaban")}</button>
          <button className='db-text-link db-quiz-text-button' type='button' onClick={restart}>{copy("Mulai ulang")}</button>
        </div>
        <div className='db-actions'>
          <a className='db-text-link db-quiz-text-button' href={copy("/find-your-voice")}>{copy("Pelajari tiga peran")}</a>
          <a className='db-text-link db-quiz-text-button' href={copy("/tools/quality-check")}>{copy("Coba Quality Check")}</a>
        </div>
      </section>
      <aside className='db-dna-result-poster' aria-label='Ringkasan hasil Creator DNA'>
        <p className='db-micro'>Distrik Berisik · Creator DNA</p>
        <div><h3>{result}</h3>{roles.filter(role => leading.includes(role.name)).map(role => <p key={role.name}>{copy(role.tagline)}</p>)}</div>
        <p className='db-micro'>Berisi. Berisik. Berdampak.</p>
      </aside>
    </div>
  )
}
