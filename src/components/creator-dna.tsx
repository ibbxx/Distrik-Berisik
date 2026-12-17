import { EditableCopy } from '@/components/editable-copy'
import { useCms, useCopy } from '@/content/cms-context'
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
  const { preview } = useCms()
  const copy = useCopy("Creator DNA")
  const [draft, setDraft] = useState(() => preview ? restoreDnaDraft(null) : readDraft())
  const heading = useRef<HTMLHeadingElement>(null)
  const moveFocus = useRef(false)
  const question = dnaQuestions[draft.step]
  const selected = draft.answers[draft.step]

  useEffect(() => {
    if (preview) return
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(draft))
    } catch {
      // The quiz still works when browser storage is unavailable.
    }
  }, [draft, preview])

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
      <form data-preview-local className='db-card db-quiz' onSubmit={next} aria-label={copy("Creator DNA")}>
        <p className='db-kicker'><EditableCopy group="Creator DNA" initial={"Pertanyaan "}>{copy("Pertanyaan ")}</EditableCopy>{draft.step + 1}<EditableCopy group="Creator DNA" initial={" dari "}>{copy(" dari ")}</EditableCopy>{dnaQuestions.length}</p>
        <progress value={draft.step + 1} max={dnaQuestions.length} aria-label={copy("Progres Creator DNA")} />
        <h2 id='dna-question' tabIndex={-1} ref={heading}><EditableCopy group="Creator DNA" initial={question.question}>{copy(question.question)}</EditableCopy></h2>
        <p id='dna-choice-help' className='db-muted'><EditableCopy group='Creator DNA' initial='Setiap jawaban menambah satu poin ke salah satu peran. Hasil akhir menunjukkan peran dengan poin tertinggi dan persentase ketiganya.' /></p>
        <fieldset aria-labelledby='dna-question' aria-describedby='dna-choice-help'>
          {roles.map(({ name }) => (
            <label key={name} className='db-quiz-option'>
              <input type='radio' name='dna-option' checked={selected === name} onChange={() => choose(name)} />
              <EditableCopy group="Creator DNA" initial={question.options[name]} />
            </label>
          ))}
        </fieldset>
        <div className='db-actions'>
          {draft.step > 0 && <ActionButton label={<EditableCopy group='Creator DNA' initial={"Kembali"} />} onClick={() => moveTo(draft.step - 1)} />}
          <ActionButton type='submit' label={<EditableCopy group='Creator DNA' initial={draft.step === dnaQuestions.length - 1 ? 'Lihat hasil' : 'Lanjutkan'} />} disabled={!selected} />
          {draft.step > 0 && <button className='db-text-link db-quiz-text-button' type='button' onClick={restart}><EditableCopy group="Creator DNA" initial={"Mulai ulang"}>{copy("Mulai ulang")}</EditableCopy></button>}
        </div>
      </form>
    )
  }

  const { scores, leading } = scoreCreatorDna(draft.answers)
  const result = leading.map(copy).join(' × ')

  return (
    <div className='db-dna-result-layout'>
      <section className='db-card db-quiz' aria-labelledby='dna-result'>
        <p className='db-kicker' lang='en'><EditableCopy group="Creator DNA" initial={"Your Creator DNA"}>{copy("Your Creator DNA")}</EditableCopy></p>
        <h2 id='dna-result' tabIndex={-1} ref={heading}>{result}</h2>
        <div className='db-quiz-result-block'>
          {roles.filter(role => leading.includes(role.name)).map(role => <p key={role.name}><strong><EditableCopy group="Creator DNA" initial={role.name}>{copy(role.name)}</EditableCopy></strong> · <EditableCopy group="Creator DNA" initial={role.description} /></p>)}
        </div>
        <dl className='db-quiz-result-block db-dna-scores'>
          {scores.map(({ role, points, percent }) => (
            <div key={role}>
              <dt><EditableCopy group="Creator DNA" initial={role}>{copy(role)}</EditableCopy></dt>
              <dd><strong>{percent}%</strong> <span className='db-muted'>({points}/{dnaQuestions.length})</span></dd>
              <dd className='db-dna-score-meter' aria-hidden='true'>
                <meter min={0} max={dnaQuestions.length} value={points} />
              </dd>
            </div>
          ))}
        </dl>
        <p className='db-muted'><EditableCopy group="Creator DNA" initial={"Persentase dibulatkan untuk tiap peran. "}>{copy("Persentase dibulatkan untuk tiap peran. ")}</EditableCopy><EditableCopy group="Creator DNA" initial={reflection}>{copy(reflection)}</EditableCopy></p>
        <div className='db-actions'>
          <ActionButton label={<EditableCopy group='Creator DNA' initial={"Unduh hasil"} />} onClick={() => downloadTextFile(
            'creator-dna-distrik-berisik.txt',
            [copy('Creator DNA · Distrik Berisik'), result, '', ...scores.map(({ role, points, percent }) =>
              copy(role) + ': ' + percent + '% (' + points + '/' + dnaQuestions.length + ')'
            ), '', copy(reflection)].join('\n')
          )} />
          <button className='db-text-link db-quiz-text-button' type='button' onClick={() => moveTo(dnaQuestions.length - 1)}><EditableCopy group="Creator DNA" initial={"Ubah jawaban"}>{copy("Ubah jawaban")}</EditableCopy></button>
          <button className='db-text-link db-quiz-text-button' type='button' onClick={restart}><EditableCopy group="Creator DNA" initial={"Mulai ulang"}>{copy("Mulai ulang")}</EditableCopy></button>
        </div>
        <div className='db-actions'>
          <a className='db-text-link db-quiz-text-button' href={copy("/find-your-voice")}><EditableCopy group="Creator DNA" initial={"Pelajari tiga peran"}>{copy("Pelajari tiga peran")}</EditableCopy></a>
          <a className='db-text-link db-quiz-text-button' href={copy("/tools/quality-check")}><EditableCopy group="Creator DNA" initial={"Coba Quality Check"}>{copy("Coba Quality Check")}</EditableCopy></a>
        </div>
      </section>
      <aside className='db-dna-result-poster' aria-label='Ringkasan hasil Creator DNA'>
        <p className='db-micro'><EditableCopy group="Creator DNA" initial="Distrik Berisik · Creator DNA">{"Distrik Berisik · Creator DNA"}</EditableCopy></p>
        <div><h3>{result}</h3>{roles.filter(role => leading.includes(role.name)).map(role => <p key={role.name}><EditableCopy group="Creator DNA" initial={role.tagline}>{copy(role.tagline)}</EditableCopy></p>)}</div>
        <p className='db-micro'><EditableCopy group="Creator DNA" initial="Berisi. Berisik. Berdampak.">{"Berisi. Berisik. Berdampak."}</EditableCopy></p>
      </aside>
    </div>
  )
}
