import { EditableCopy } from '@/components/editable-copy'
import { useCms, useCopy } from '@/content/cms-context'
import { getSiteList, roadmapLists } from '@/content/site-lists'
import { TextList } from './editable-list'
import { resolveCmsRoute } from '@/content/cms'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ActionButton } from '@/components/ui/action-button'
import {
  emptyPathDraft, getPathQuestion, getPathResult, pathChoiceHelp, pathDraftStorageKey, pathQuestions, restorePathDraft, segments, sessionPath, updatePathAnswer
} from '@/content/blueprint'
import type { PathDraft } from '@/content/blueprint'
import { downloadTextFile } from '@/lib/utils'

function readDraft(search: string, preview: boolean): PathDraft {
  let draft = emptyPathDraft
  try {
    if (!preview) draft = restorePathDraft(window.sessionStorage.getItem(pathDraftStorageKey))
  } catch {
    // The quiz still works when browser storage is unavailable.
  }

  const segmentParam = new URLSearchParams(search).get('segment')
  const segment = segments.find(item => item.title.toLowerCase() === segmentParam)
  if (!segment || segment.title === draft.answers[0]) return draft

  return { ...updatePathAnswer({ ...draft, step: 0 }, segment.title), step: 1 }
}

export default function FindYourPath() {
  const copy = useCopy("Find Your Path")
  const { snapshot, preview, search } = useCms()
  const [draft, setDraft] = useState(() => readDraft(search ?? window.location.search, preview))
  const heading = useRef<HTMLHeadingElement>(null)
  const moveFocus = useRef(false)

  useEffect(() => {
    if (preview) return
    const url = new URL(window.location.href)
    if (url.searchParams.has('segment')) {
      url.searchParams.delete('segment')
      window.history.replaceState(window.history.state, '', url)
    }
  }, [preview])

  useEffect(() => {
    if (preview) return
    try {
      window.sessionStorage.setItem(pathDraftStorageKey, JSON.stringify(draft))
    } catch {
      // The answers remain available while this page is open.
    }
  }, [draft, preview])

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
      <form data-preview-local id='find-path-quiz' className='db-card db-quiz' onSubmit={next} aria-label={copy("Find Your Path")}>
        <p className='db-kicker'><EditableCopy group="Find Your Path" initial={"Langkah "}>{copy("Langkah ")}</EditableCopy>{draft.step + 1}<EditableCopy group="Find Your Path" initial={" dari "}>{copy(" dari ")}</EditableCopy>{pathQuestions.length}</p>
        <progress value={draft.step + 1} max={pathQuestions.length} aria-label={copy("Progres Find Your Path")} />
        <h2 id='path-question' tabIndex={-1} ref={heading} lang='en'><EditableCopy group="Find Your Path" initial={question.title}>{copy(question.title)}</EditableCopy></h2>
        <p id='path-choice-help' className='db-muted'><EditableCopy group='Find Your Path' initial={pathChoiceHelp[draft.step]} /></p>
        <fieldset aria-labelledby='path-question' aria-describedby='path-choice-help'>
          {question.options.map(option => (
            <label key={option} className='db-quiz-option' lang='en'>
              <input
                type='radio'
                name='path-option'
                value={option}
                checked={selected === option}
                onChange={() => setDraft(current => updatePathAnswer(current, option))}
              />
              <EditableCopy group="Find Your Path" initial={option}>{copy(option)}</EditableCopy>
            </label>
          ))}
        </fieldset>
        {selected === null && <p className='db-muted'><EditableCopy group="Find Your Path" initial={"Format dilewati. Anda masih bisa memilih format di atas."}>{copy("Format dilewati. Anda masih bisa memilih format di atas.")}</EditableCopy></p>}
        <div className='db-actions'>
          {draft.step > 0 && <ActionButton label={<EditableCopy group='Find Your Path' initial={"Kembali"} />} onClick={goBack} />}
          <ActionButton type='submit' label={<EditableCopy group='Find Your Path' initial={draft.step === pathQuestions.length - 1 ? 'Lihat rekomendasi' : 'Lanjutkan'} />} disabled={selected === undefined} />
        </div>
        {draft.step > 0 && (
          <div className='db-actions'>
            {draft.step === 2 && <button className='db-text-link db-quiz-text-button' type='button' onClick={skipFormat}><EditableCopy group="Find Your Path" initial={"Lewati format"}>{copy("Lewati format")}</EditableCopy></button>}
            <button className='db-text-link db-quiz-text-button' type='button' onClick={restart}><EditableCopy group="Find Your Path" initial={"Mulai ulang"}>{copy("Mulai ulang")}</EditableCopy></button>
          </div>
        )}
      </form>
    )
  }

  const { recommendation, roadmap, roadmapKey, session, starter } = getPathResult(draft.answers)
  const roadmapList = roadmapLists[roadmapKey]
  const steps = getSiteList(snapshot, roadmapList)
  const profile = draft.answers.flatMap(answer => answer ? [copy(answer)] : []).join(' · ')
  const headingText = copy(starter ? 'Let’s Get You Started.' : 'Let’s Grow Together.')

  return (
    <section className='db-card db-quiz' aria-labelledby='path-result'>
      <p className='db-kicker' lang='en'><EditableCopy group="Find Your Path" initial={"Your Next Chapter"}>{copy("Your Next Chapter")}</EditableCopy></p>
      <h2 id='path-result' ref={heading} tabIndex={-1} lang='en'>{headingText}</h2>
      <p><strong><EditableCopy group='Find Your Path' initial='Pilihan Anda' /></strong> · {profile}</p>
      <div className='db-quiz-result-block'>
        <h3><EditableCopy group='Find Your Path' initial={steps.length === 3 ? 'Rencana tiga langkah' : 'Langkah roadmap'} /></h3>
        <p className='db-muted'><EditableCopy group='Find Your Path' initial={roadmap.title} /></p>
        <TextList list={roadmapList} className='db-reading-list' ordered />
      </div>
      <div className='db-quiz-result-block'>
        <p className='db-kicker'><EditableCopy group="Find Your Path" initial={"Rekomendasi"}>{copy("Rekomendasi")}</EditableCopy></p>
        <h3><EditableCopy group="Find Your Path" initial={recommendation.title}>{copy(recommendation.title)}</EditableCopy></h3>
        {draft.answers[3] && <p className='db-muted'><EditableCopy group='Find Your Path' initial='Kebutuhan utama' /> · {copy(draft.answers[3])}</p>}
        <p><EditableCopy group="Find Your Path" initial={recommendation.description}>{copy(recommendation.description)}</EditableCopy></p>
        {recommendation.path !== sessionPath && <ActionButton href={resolveCmsRoute(snapshot, recommendation.path) ? recommendation.path : '/programs'} label={<EditableCopy group='Find Your Path' initial={recommendation.label} />} />}
      </div>
      <div className='db-quiz-result-block'>
        <p className='db-kicker'><EditableCopy group='Find Your Path' initial='Saran sesi' /></p>
        <h3><EditableCopy group="Find Your Path" initial={session.title}>{copy(session.title)}</EditableCopy></h3>
        <p><EditableCopy group="Find Your Path" initial={session.description}>{copy(session.description)}</EditableCopy><EditableCopy group="Find Your Path" initial={" Bawa jawaban Anda untuk menyiapkan permintaan di halaman sesi."}>{copy(" Bawa jawaban Anda untuk menyiapkan permintaan di halaman sesi.")}</EditableCopy></p>
        <ActionButton href={sessionPath + '?from=find-your-path'} label={<EditableCopy group='Find Your Path' initial='Lihat informasi Discovery Sessions' />} />
      </div>
      <div className='db-actions'>
        <ActionButton label={<EditableCopy group='Find Your Path' initial={"Simpan roadmap"} />} onClick={() => downloadTextFile(
          'roadmap-distrik-berisik.txt',
          [copy('Find Your Path · Distrik Berisik'), headingText, profile, ...steps.map((step, index) => (index + 1) + '. ' + step.title),
            copy('Rekomendasi: ') + copy(recommendation.title), copy('Sesi: ') + copy(session.title)].join('\n')
        )} />
        <button className='db-text-link db-quiz-text-button' type='button' onClick={goBack}><EditableCopy group="Find Your Path" initial={"Ubah jawaban"}>{copy("Ubah jawaban")}</EditableCopy></button>
        <button className='db-text-link db-quiz-text-button' type='button' onClick={restart}><EditableCopy group="Find Your Path" initial={"Mulai ulang"}>{copy("Mulai ulang")}</EditableCopy></button>
      </div>
    </section>
  )
}
