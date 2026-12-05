import { useCms, useCopy } from '@/content/cms-context'
import { resolveCmsRoute } from '@/content/cms'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ActionButton } from '@/components/ui/action-button'
import {
  emptyPathDraft, getPathQuestion, getPathResult, pathDraftStorageKey, pathQuestions, restorePathDraft, segments, sessionPath, updatePathAnswer
} from '@/content/blueprint'
import type { PathDraft } from '@/content/blueprint'
import { downloadTextFile } from '@/lib/utils'

function readDraft(): PathDraft {
  let draft = emptyPathDraft
  try {
    draft = restorePathDraft(window.sessionStorage.getItem(pathDraftStorageKey))
  } catch {
    // The quiz still works when browser storage is unavailable.
  }

  const segmentParam = new URLSearchParams(window.location.search).get('segment')
  const segment = segments.find(item => item.title.toLowerCase() === segmentParam)
  if (!segment || segment.title === draft.answers[0]) return draft

  return { ...updatePathAnswer({ ...draft, step: 0 }, segment.title), step: 1 }
}

export default function FindYourPath() {
  const copy = useCopy("Find Your Path")
  const { snapshot } = useCms()
  const [draft, setDraft] = useState(readDraft)
  const heading = useRef<HTMLHeadingElement>(null)
  const moveFocus = useRef(false)

  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.has('segment')) {
      url.searchParams.delete('segment')
      window.history.replaceState(window.history.state, '', url)
    }
  }, [])

  useEffect(() => {
    try {
      window.sessionStorage.setItem(pathDraftStorageKey, JSON.stringify(draft))
    } catch {
      // The answers remain available while this page is open.
    }
  }, [draft])

  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    heading.current?.focus()
  }, [draft.step])

  function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (draft.answers[draft.step] === undefined) return
    moveFocus.current = true
    setDraft({ ...draft, step: draft.step + 1 })
  }

  function skipFormat() {
    moveFocus.current = true
    setDraft(current => ({ ...updatePathAnswer(current, null), step: current.step + 1 }))
  }

  function goBack() {
    moveFocus.current = true
    setDraft(current => ({ ...current, step: current.step - 1 }))
  }

  function restart() {
    moveFocus.current = true
    setDraft(emptyPathDraft)
  }

  const question = getPathQuestion(draft.step, draft.answers[0])
  const selected = draft.answers[draft.step]

  if (question) {
    return (
      <form id='find-path-quiz' className='db-card db-quiz' onSubmit={next} aria-label={copy("Find Your Path")}>
        <p className='db-kicker'>{copy("Langkah ")}{draft.step + 1}{copy(" dari ")}{pathQuestions.length}</p>
        <progress value={draft.step + 1} max={pathQuestions.length} aria-label={copy("Progres Find Your Path")} />
        <h2 id='path-question' tabIndex={-1} ref={heading} lang='en'>{copy(question.title)}</h2>
        <fieldset aria-labelledby='path-question'>
          {question.options.map(option => (
            <label key={option} className='db-quiz-option' lang='en'>
              <input
                type='radio'
                name='path-option'
                value={option}
                checked={selected === option}
                onChange={() => setDraft(current => updatePathAnswer(current, option))}
              />
              {copy(option)}
            </label>
          ))}
        </fieldset>
        {selected === null && <p className='db-muted'>{copy("Format dilewati. Anda masih bisa memilih format di atas.")}</p>}
        <div className='db-actions'>
          {draft.step > 0 && <ActionButton label={copy("Kembali")} onClick={goBack} />}
          <ActionButton type='submit' label={draft.step === pathQuestions.length - 1 ? copy("Lihat rekomendasi") : copy("Lanjutkan")} disabled={selected === undefined} />
        </div>
        {draft.step > 0 && (
          <div className='db-actions'>
            {draft.step === 2 && <button className='db-text-link db-quiz-text-button' type='button' onClick={skipFormat}>{copy("Lewati format")}</button>}
            <button className='db-text-link db-quiz-text-button' type='button' onClick={restart}>{copy("Mulai ulang")}</button>
          </div>
        )}
      </form>
    )
  }

  const { recommendation, roadmap, session, starter } = getPathResult(draft.answers)
  const profile = draft.answers.flatMap(answer => answer ? [copy(answer)] : []).join(' · ')
  const headingText = copy(starter ? 'Let’s Get You Started.' : 'Let’s Grow Together.')

  return (
    <section className='db-card db-quiz' aria-labelledby='path-result'>
      <p className='db-kicker' lang='en'>{copy("Your Next Chapter")}</p>
      <h2 id='path-result' ref={heading} tabIndex={-1} lang='en'>{headingText}</h2>
      <p>{profile}</p>
      <div className='db-quiz-result-block'>
        <h3>{copy("Tiga langkah roadmap")}</h3>
        <ol className='db-reading-list'>{roadmap.steps.map(step => <li key={step}>{copy(step)}</li>)}</ol>
      </div>
      <div className='db-quiz-result-block'>
        <p className='db-kicker'>{copy("Rekomendasi")}</p>
        <h3>{copy(recommendation.title)}</h3>
        <p>{copy(recommendation.description)}</p>
        {recommendation.path !== sessionPath && <ActionButton href={resolveCmsRoute(snapshot, recommendation.path) ? recommendation.path : '/programs'} label={copy(recommendation.label)} />}
      </div>
      <div className='db-quiz-result-block'>
        <h3>{copy(session.title)}</h3>
        <p>{copy(session.description)}{copy(" Bawa jawaban Anda untuk menyiapkan permintaan di halaman sesi.")}</p>
        <ActionButton href={sessionPath + copy("?from=find-your-path")} label={copy("Siapkan permintaan sesi")} />
      </div>
      <div className='db-actions'>
        <ActionButton label={copy("Simpan roadmap")} onClick={() => downloadTextFile(
          'roadmap-distrik-berisik.txt',
          [copy('Find Your Path · Distrik Berisik'), headingText, profile, ...roadmap.steps.map((step, index) => (index + 1) + '. ' + copy(step)),
            copy('Rekomendasi: ') + copy(recommendation.title), copy('Sesi: ') + copy(session.title)].join('\n')
        )} />
        <button className='db-text-link db-quiz-text-button' type='button' onClick={goBack}>{copy("Ubah jawaban")}</button>
        <button className='db-text-link db-quiz-text-button' type='button' onClick={restart}>{copy("Mulai ulang")}</button>
      </div>
    </section>
  )
}
