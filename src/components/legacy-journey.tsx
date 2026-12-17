import { EditableSelect } from '@/components/editable-select'
import { EditableCopy } from '@/components/editable-copy'
import { lazy, Suspense, useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Copy } from 'lucide-react'
import { useCopy } from '@/content/cms-context'
import { legacyJourney as text, legacyPaths } from '@/content/legacy'
import { legacyIndependence } from '@/content/district'
import { ListControls, ListText, useSiteList } from './editable-list'
import { ActionButton } from './ui/action-button'
import '../styles/legacy-journey.css'

const AllianceIntake = lazy(() => import('./alliance-intake'))

export function LegacyJourney() {
  const copy = useCopy('LEGACY')
  const id = useId()
  const [choice, setChoice] = useState(legacyPaths[0].id)
  const [step, setStep] = useState(0)
  const [brief, setBrief] = useState<{ name: string; story: string; path: string } | null>(null)
  const [sending, setSending] = useState(false)
  const [copyStatus, setCopyStatus] = useState('')
  const nameInput = useRef<HTMLInputElement>(null)
  const storyInput = useRef<HTMLTextAreaElement>(null)
  const resultHeading = useRef<HTMLHeadingElement>(null)
  const resultSection = useRef<HTMLElement>(null)
  const active = legacyPaths.find(path => path.id === choice) ?? legacyPaths[0]
  const currentStep = active.steps[step]
  const briefText = brief
    ? [copy(text.draft), copy(text.name) + ': ' + brief.name, copy(text.focus) + ': ' + copy(active.title), copy(text.story) + ': ' + brief.story].join('\n')
    : ''

  useEffect(() => {
    if (!brief || !resultHeading.current) return
    resultHeading.current.focus({ preventScroll: true })
    resultSection.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [brief])

  function clearBrief() {
    setBrief(null)
    setCopyStatus('')
  }

  function choose(value: string) {
    setChoice(value)
    setStep(0)
    clearBrief()
  }

  function createBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const name = String(fields.get('name') ?? '').trim()
    const story = String(fields.get('story') ?? '').trim()
    if (!name || !story) {
      const field = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(!name ? '[name=name]' : '[name=story]')
      field?.setCustomValidity(copy(text.requiredStory))
      form.reportValidity()
      return
    }
    setBrief({ name, story, path: active.id })
    setCopyStatus('')
  }

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(briefText)
      setCopyStatus(copy(text.copied))
    } catch {
      setCopyStatus(copy(text.copyError))
    }
  }

  return <section className='db-legacy-journey' aria-labelledby={id + '-title'}>
    <header className='db-legacy-journey-intro'>
      <p className='db-legacy-eyebrow'><EditableCopy group="LEGACY" initial="Strategy · Support · Stories">{"Strategy · Support · Stories"}</EditableCopy></p>
      <div><h2 id={id + '-title'}><EditableCopy group="LEGACY" initial={text.title}>{copy(text.title)}</EditableCopy></h2><p><EditableCopy group="LEGACY" initial={text.intro}>{copy(text.intro)}</EditableCopy></p></div>
    </header>
    <div className='db-legacy-body'>
    <div className='db-legacy-section-heading'><span aria-hidden='true'>01 /</span><h3><EditableCopy group="LEGACY" initial={text.choose}>{copy(text.choose)}</EditableCopy></h3></div>
    <div className='db-legacy-choices' role='group' aria-label={copy(text.focus)}>
      {legacyPaths.map((path, index) => <button key={path.id} type='button' aria-pressed={path.id === choice} disabled={sending} onClick={() => choose(path.id)}>
        <small>0{index + 1}<span aria-hidden='true'>{path.id === choice ? '✓' : '↗'}</span></small><strong><EditableCopy group="LEGACY" initial={path.title}>{copy(path.title)}</EditableCopy></strong>
      </button>)}
    </div>
    <div className='db-legacy-picked' aria-live='polite'>
      <div><h4><EditableCopy group="LEGACY" initial={active.title}>{copy(active.title)}</EditableCopy></h4><p><EditableCopy group="LEGACY" initial={active.description}>{copy(active.description)}</EditableCopy></p>
      <ul className='db-legacy-tags'>{active.tags.map(tag => <li key={tag}><EditableCopy group="LEGACY" initial={tag}>{copy(tag)}</EditableCopy></li>)}</ul>
      </div>
      <ActionButton label={<EditableCopy group='LEGACY' initial={text.action} />} onClick={() => nameInput.current?.focus()} />
    </div>
    <div className='db-legacy-section-heading'><span aria-hidden='true'>02 /</span><h3><EditableCopy group="LEGACY" initial={text.how}>{copy(text.how)}</EditableCopy></h3></div>
    <div className='db-legacy-steps' role='group' aria-label={copy(text.how)}>
      {active.steps.map((item, index) => <button key={index} type='button' aria-pressed={index === step} aria-controls={id + '-step'} onClick={() => setStep(index)}>
        <small>0{index + 1}</small><strong><EditableCopy group="LEGACY" initial={item.title}>{copy(item.title)}</EditableCopy></strong>
      </button>)}
    </div>
    <div className='db-legacy-step-detail' id={id + '-step'} aria-live='polite'>
      <h4><EditableCopy group="LEGACY" initial={currentStep.title}>{copy(currentStep.title)}</EditableCopy></h4><p><EditableCopy group="LEGACY" initial={currentStep.description}>{copy(currentStep.description)}</EditableCopy></p><p><strong><EditableCopy group="LEGACY" initial={currentStep.output}>{copy(currentStep.output)}</EditableCopy></strong></p>
    </div>
    <form data-preview-local className='db-legacy-brief' onSubmit={createBrief} onChange={clearBrief} aria-labelledby={id + '-brief'} aria-describedby={id + '-privacy'}>
      <div><p className='db-legacy-eyebrow'><EditableCopy group="LEGACY" initial="03 / Brief">{"03 / Brief"}</EditableCopy></p><h3 id={id + '-brief'}><EditableCopy group="LEGACY" initial={text.start}>{copy(text.start)}</EditableCopy></h3><p id={id + '-privacy'}><EditableCopy group="LEGACY" initial={text.local}>{copy(text.local)}</EditableCopy></p></div>
      <fieldset className='db-legacy-fields' disabled={sending}>
        <label><EditableCopy group="LEGACY" initial={text.name}>{copy(text.name)}</EditableCopy><input ref={nameInput} name='name' required maxLength={120} pattern='.*\S.*' /></label>
        <div className='db-legacy-focus'>
          <label htmlFor={id + '-focus'}><EditableCopy group="LEGACY" initial={text.focus} /></label>
          <EditableSelect id={id + '-focus'} group='LEGACY' label={text.focus} name='focus' value={choice}
            onChange={event => choose(event.target.value)} options={legacyPaths.map(path => ({ value: path.id, label: path.title }))} />
        </div>
        <label><EditableCopy group="LEGACY" initial={text.story}>{copy(text.story)}</EditableCopy><textarea ref={storyInput} name='story' required maxLength={800} rows={4} placeholder={copy(text.placeholder)} onChange={event => event.target.setCustomValidity('')} /></label>
        <ActionButton type='submit' label={<EditableCopy group='LEGACY' initial={text.create} />} />
      </fieldset>
    </form>
    {brief && <section ref={resultSection} className='db-legacy-result' aria-labelledby={id + '-result'}>
      <div className='db-legacy-result-summary'>
        <h3 id={id + '-result'} ref={resultHeading} tabIndex={-1}><EditableCopy group='LEGACY' initial={text.result} /></h3>
        <dl className='db-legacy-result-fields'>
          <div><dt><EditableCopy group='LEGACY' initial={text.name} /></dt><dd>{brief.name}</dd></div>
          <div><dt><EditableCopy group='LEGACY' initial={text.focus} /></dt><dd>{copy(active.title)}</dd></div>
          <div className='db-legacy-result-story'><dt><EditableCopy group='LEGACY' initial='Ide proyek' /></dt><dd>{brief.story}</dd></div>
        </dl>
        <div className='db-legacy-result-actions'>
          <ActionButton className='db-legacy-copy-button' label={<><Copy size={16} aria-hidden /><EditableCopy group='LEGACY' initial={text.copy} /></>} onClick={copyBrief} />
          <button className='db-legacy-edit-button' type='button' disabled={sending} onClick={() => storyInput.current?.focus()}><EditableCopy group='LEGACY' initial='Ubah brief' /></button>
        </div>
        <p className='db-legacy-copy-status' role='status'>{copyStatus}</p>
      </div>
      <div className='db-legacy-result-send'>
        <h4><EditableCopy group='LEGACY' initial='Kirim ke tim LEGACY' /></h4>
        <Suspense fallback={<p role='status'>Memuat formulir…</p>}><AllianceIntake kind='support' brief={brief} onSending={setSending} /></Suspense>
      </div>
    </section>}
    <footer className='db-legacy-links'><div><a href='/programs'><EditableCopy group="LEGACY" initial={text.training}>{copy(text.training)}</EditableCopy> ↗</a><a href='/newstrict'><EditableCopy group="LEGACY" initial={text.news}>{copy(text.news)}</EditableCopy> ↗</a></div><p><EditableCopy group="LEGACY" initial={text.note}>{copy(text.note)}</EditableCopy></p><p><EditableCopy group="LEGACY" initial={legacyIndependence}>{copy(legacyIndependence)}</EditableCopy></p></footer>
    </div>
  </section>
}

export function LegacyContent() {
  const copy = useCopy('LEGACY')
  const services = useSiteList('legacy')
  return <>
    <h2><EditableCopy group="LEGACY" initial={'Stories have value. Impact takes work.'}>{copy('Stories have value. Impact takes work.')}</EditableCopy></h2>
    <div className='db-grid db-copy-grid'>
      {services.map(item => <article key={item.id} className='db-copy-card'>
        <h3><ListText list='legacy' item={item} /></h3><p><ListText list='legacy' item={item} field='description' /></p>
      </article>)}
    </div>
    <ListControls list='legacy' />
    <p className='db-prose mt-4'><EditableCopy group="LEGACY" initial={legacyIndependence}>{copy(legacyIndependence)}</EditableCopy></p>
    <LegacyJourney />
    <details className='db-legacy-partner' open>
      <summary><EditableCopy group="LEGACY" initial={'Ingin menjadi mitra pendukung?'}>{copy('Ingin menjadi mitra pendukung?')}</EditableCopy></summary>
      <p><EditableCopy group="LEGACY" initial={'Tawarkan sumber daya atau kemitraan untuk mendukung proyek LEGACY.'}>{copy('Tawarkan sumber daya atau kemitraan untuk mendukung proyek LEGACY.')}</EditableCopy></p>
      <Suspense fallback={null}><AllianceIntake kind='support' topic='Kolaborasi LEGACY' /></Suspense>
    </details>
  </>
}
