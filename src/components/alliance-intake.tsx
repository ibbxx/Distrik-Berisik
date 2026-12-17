import { EditableSelect } from '@/components/editable-select'
import { EditableCopy } from '@/components/editable-copy'
import { useCms, useCopy } from '@/content/cms-context'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ActionButton } from '@/components/ui/action-button'
import { getPathQuestion, getSessionForProfile, pathDraftStorageKey, pathQuestions, restorePathDraft } from '@/content/blueprint'
import { contactTopics, intakeEndpoint, legacyBriefTopic, liveIntakeConsentVersion, supportTopics } from '@/lib/alliance-intake'
import { legacyJourney } from '@/content/legacy'
import type { IntakeKind, IntakeReceipt } from '@/lib/alliance-intake'

const statusLabels = { pending: 'Menunggu peninjauan', in_review: 'Sedang ditinjau', closed: 'Ditutup' }

function readSessionAnswers(search: string) {
  if (new URLSearchParams(search).get('from') !== 'find-your-path') return []

  try {
    const draft = restorePathDraft(window.sessionStorage.getItem(pathDraftStorageKey))
    return draft.step === pathQuestions.length ? draft.answers : []
  } catch {
    return []
  }
}

function pathOptionSections(step: 2 | 3) {
  const individual = getPathQuestion(step, 'Creator')?.options ?? []
  const media = getPathQuestion(step, 'Media')?.options ?? []
  const shared = individual.filter(option => media.includes(option))
  return [
    { label: 'Creator dan Journalist', options: individual.filter(option => !shared.includes(option)) },
    { label: 'Media', options: media.filter(option => !shared.includes(option)) },
    ...(shared.length ? [{ label: 'Semua segmen', options: shared }] : []),
  ]
}

export default function AllianceIntake({ kind, topic, brief, onSending }: {
  kind: IntakeKind; topic?: (typeof supportTopics)[number]
  brief?: { name: string; story: string; path: string }; onSending?: (sending: boolean) => void
}) {
  const { preview, search } = useCms()
  const copy = useCopy("Formulir Alliance")
  const session = kind === 'session'
  const support = kind === 'support'
  const contact = kind === 'contact'
  const contactTopic = contact ? new URLSearchParams(search ?? window.location.search).get('topik') : null
  const initialContactTopic = contactTopics.find(option => option === contactTopic)
    ?? (contactTopic === 'program' ? 'Pertanyaan program' : contactTopics[0])
  const [selectedContactTopic, setSelectedContactTopic] = useState<string>(initialContactTopic)
  const title = brief ? legacyJourney.send : session ? 'Permintaan sesi' : support ? 'Tawarkan dukungan' : contact ? 'Kirim pesan' : 'Aplikasi Alliance'
  const supportTopic = brief ? legacyBriefTopic : topic
  const [answers] = useState(() => session && !preview ? readSessionAnswers(search ?? window.location.search) : [])
  const [segment, setSegment] = useState(answers[0] ?? '')
  const [level, setLevel] = useState(answers[1] ?? '')
  const [format, setFormat] = useState(answers[2] ?? '')
  const [need, setNeed] = useState(answers[3] ?? '')
  const [status, setStatus] = useState<{ message: string; state: 'loading' | 'error' | 'success' }>()
  const [availability, setAvailability] = useState<'checking' | 'unavailable' | 'ready'>('checking')
  const [recheck, setRecheck] = useState(0)
  const [consent, setConsent] = useState(false)
  const [pending, setPending] = useState(false)
  const [receipt, setReceipt] = useState<IntakeReceipt | null>(null)
  const submitting = useRef(false)
  const attempt = useRef<{ fields: string; requestId: string } | null>(null)
  const sessionTitle = session && segment && level ? getSessionForProfile(segment, level).title : null

  useEffect(() => {
    if (preview) return
    const controller = new AbortController()
    setAvailability('checking')
    fetch(intakeEndpoint, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8_000)]), cache: 'no-store' })
      .then(async response => response.ok && response.headers.get('content-type')?.includes('application/json') ? (await response.json()).mode : null)
      .then(mode => {
        if (controller.signal.aborted) return
        setAvailability(mode === 'live' ? 'ready' : 'unavailable')
      })
      .catch(() => { if (!controller.signal.aborted) setAvailability('unavailable') })
    return () => controller.abort()
  }, [preview, recheck])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (preview || availability !== 'ready' || !consent || submitting.current) return

    const fields = Object.fromEntries(new FormData(event.currentTarget))
    const serialized = JSON.stringify(fields)
    if (attempt.current?.fields !== serialized) {
      attempt.current = { fields: serialized, requestId: crypto.randomUUID() }
    }

    submitting.current = true
    setPending(true)
    onSending?.(true)
    setStatus({ message: copy('Mencatat kiriman…'), state: 'loading' })
    try {
      const response = await fetch(intakeEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, fields, consentVersion: liveIntakeConsentVersion, requestId: attempt.current.requestId, source: window.location.pathname.replace(/\/+$/, '') || '/' }),
        signal: AbortSignal.timeout(12_000)
      })
      const result = await response.json()
      if (!response.ok) {
        setStatus({ message: typeof result.error === 'string' ? result.error : copy('Kiriman belum dapat dikonfirmasi. Coba lagi.'), state: 'error' })
        return
      }
      if (typeof result.reference !== 'string' || !Object.hasOwn(statusLabels, result.status)) {
        throw new Error('Invalid receipt')
      }
      setReceipt(result)
    } catch {
      setStatus({ message: copy('Kiriman belum dapat dikonfirmasi. Coba lagi dengan isian yang sama.'), state: 'error' })
    } finally {
      submitting.current = false
      setPending(false)
      onSending?.(false)
    }
  }

  if (receipt) {
    return (
      <div className='db-card db-status' role='status' data-state='success'>
        <h3>{brief ? <EditableCopy group='LEGACY' initial={legacyJourney.sent} /> : session ? copy('Permintaan sesi tercatat') : support ? 'Penawaran tercatat' : contact ? 'Pesan diterima' : copy('Aplikasi Alliance tercatat')}</h3>
        <p><EditableCopy group="Formulir Alliance" initial={statusLabels[receipt.status]}>{copy(statusLabels[receipt.status])}</EditableCopy> · <strong><EditableCopy group="Formulir Alliance" initial={"Referensi "}>{copy("Referensi ")}</EditableCopy>{receipt.reference}</strong></p>
        <p>Tim Distrik Berisik akan meninjau kiriman Anda.</p>
      </div>
    )
  }

  return (
    <form className='db-form' onSubmit={submit} aria-label={title}>
      {preview && <p>Pratinjau formulir. Data tidak dikirim.</p>}
      {!preview && availability !== 'ready' && <div role='status'>
        {availability === 'checking' ? 'Memeriksa penerimaan…' : <>Formulir sementara belum bisa menerima kiriman. <button type='button' onClick={() => setRecheck(value => value + 1)}>Coba lagi</button></>}
      </div>}
      {answers.length > 0 && <p><EditableCopy group="Formulir Alliance" initial={"Segmen, level, format, dan kebutuhan diambil dari Find Your Path. Anda dapat mengubahnya di bawah."}>{copy("Segmen, level, format, dan kebutuhan diambil dari Find Your Path. Anda dapat mengubahnya di bawah.")}</EditableCopy></p>}
      <fieldset className='db-intake-fields' disabled={pending}>
        {brief ? <input type='hidden' name='Nama' value={brief.name} /> :
          <label className='db-field'><EditableCopy group="Formulir Alliance" initial="Nama" /><input name='Nama' autoComplete='name' required maxLength={120} /></label>}
        <label className='db-field'><EditableCopy group="Formulir Alliance" initial={"Email"}>{copy("Email")}</EditableCopy><input name='Email' type='email' autoComplete='email' required maxLength={254} />
        </label>
        <input hidden name='website' tabIndex={-1} autoComplete='off' />
        {contact ? <>
          <label className='db-field'><EditableCopy group='Contact' initial='Topik pesan' />
            <select name='Topik' value={selectedContactTopic} onChange={event => setSelectedContactTopic(event.target.value)}>
              {contactTopics.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
          {selectedContactTopic === 'Newsletter' ? <input type='hidden' name='Catatan' value='Permintaan berlangganan newsletter' /> :
            <label className='db-field'><EditableCopy group='Contact' initial='Pesan' /><textarea name='Catatan' rows={5} required maxLength={2000}
              defaultValue={contactTopic === 'program' || contactTopic === 'Minat program' ? new URLSearchParams(search ?? window.location.search).get('program')?.slice(0, 100) : undefined} /></label>}
        </> : support ? <>
          <input type='hidden' name='Topik' value={supportTopic ?? ''} />
          {brief ? <>
            <input type='hidden' name='Jalur LEGACY' value={brief.path} />
            <input type='hidden' name='Catatan' value={brief.story} />
          </> : <label className='db-field'><EditableCopy group="Formulir Alliance" initial="Bentuk dukungan" /><textarea name='Catatan' rows={4} required maxLength={2000} /></label>}
        </> : <>
          {!session && (
            <label className='db-field'><EditableCopy group="Formulir Alliance" initial={"Kota"}>{copy("Kota")}</EditableCopy><input name='Kota' autoComplete='address-level2' required maxLength={100} />
            </label>
          )}
          <div className='db-field'>
            <label htmlFor='intake-segment'><EditableCopy group="Formulir Alliance" initial={"Segmen"}>{copy("Segmen")}</EditableCopy></label>
            <EditableSelect id='intake-segment' group='Formulir Alliance' label='Segmen' name='Segmen' value={segment}
              placeholder='Pilih segmen' options={getPathQuestion(0)?.options ?? []} onChange={event => {
                setSegment(event.target.value)
                setFormat('')
                setNeed('')
              }} required />
          </div>
          <div className='db-field'>
            <label htmlFor='intake-level'><EditableCopy group="Formulir Alliance" initial={"Tahap perkembangan"}>{copy("Tahap perkembangan")}</EditableCopy></label>
            <EditableSelect id='intake-level' group='Formulir Alliance' label='Tahap perkembangan' name='Level' value={level}
              placeholder='Pilih tahap' options={getPathQuestion(1)?.options ?? []} onChange={event => setLevel(event.target.value)} required />
          </div>
          {session ? (
            <>
              <div className='db-field'>
                <label htmlFor='intake-format'>{segment === 'Media' ? copy("Jenis media") : copy("Format karya")}<EditableCopy group="Formulir Alliance" initial={" (opsional)"}>{copy(" (opsional)")}</EditableCopy></label>
                <EditableSelect id='intake-format' group='Formulir Alliance' label='Format karya' name='Format' value={format}
                  placeholder='Pilih jika sudah tahu' options={segment ? getPathQuestion(2, segment)?.options ?? [] : []}
                  sections={pathOptionSections(2)} onChange={event => setFormat(event.target.value)} disabled={!segment} />
              </div>
              <div className='db-field'>
                <label htmlFor='intake-need'><EditableCopy group="Formulir Alliance" initial={"Kebutuhan utama"}>{copy("Kebutuhan utama")}</EditableCopy></label>
                <EditableSelect id='intake-need' group='Formulir Alliance' label='Kebutuhan utama' name='Kebutuhan' value={need}
                  placeholder='Pilih kebutuhan' options={segment ? getPathQuestion(3, segment)?.options ?? [] : []}
                  sections={pathOptionSections(3)} onChange={event => setNeed(event.target.value)} disabled={!segment} required />
              </div>
              {sessionTitle && <p><EditableCopy group="Formulir Alliance" initial={"Jenis sesi yang sesuai "}>{copy("Jenis sesi yang sesuai ")}</EditableCopy><strong><EditableCopy group="Formulir Alliance" initial={sessionTitle}>{copy(sessionTitle)}</EditableCopy></strong></p>}
              <label className='db-field'><EditableCopy group="Formulir Alliance" initial={"Catatan tambahan (opsional)"}>{copy("Catatan tambahan (opsional)")}</EditableCopy><textarea name='Catatan tambahan' rows={4} maxLength={1000} />
              </label>
            </>
          ) : (
            <>
              <label className='db-field'><EditableCopy group="Formulir Alliance" initial={"Tautan karya atau profil institusi (opsional)"}>{copy("Tautan karya atau profil institusi (opsional)")}</EditableCopy><input name='Tautan karya' type='url' maxLength={500} />
              </label>
              <label className='db-field'><EditableCopy group="Formulir Alliance" initial={"Kebutuhan"}>{copy("Kebutuhan")}</EditableCopy><textarea name='Kebutuhan' rows={3} required maxLength={1000} />
              </label>
              <label className='db-field'><EditableCopy group="Formulir Alliance" initial={"Motivasi bergabung"}>{copy("Motivasi bergabung")}</EditableCopy><textarea name='Motivasi' rows={4} required maxLength={2000} />
              </label>
            </>
          )}
        </>}
      </fieldset>
      <label className='db-quiz-option'>
        <input type='checkbox' checked={consent} disabled={pending} onChange={event => setConsent(event.target.checked)} />
        <span>{contact && selectedContactTopic === 'Newsletter' ? 'Saya setuju data ini disimpan dan email saya digunakan untuk pengelolaan newsletter Distrik Berisik.'
          : 'Saya menyetujui penyimpanan data ini oleh tim Distrik Berisik untuk meninjau dan menindaklanjuti kiriman.'}</span>
      </label>
      {!contact && <a className='db-text-link' href='/contact#kirim-pesan'><EditableCopy group='Formulir Alliance' initial='Kontak pengelolaan data' /></a>}
      <div className='db-actions'>
        <ActionButton label={<EditableCopy group={brief && !pending ? 'LEGACY' : 'Formulir Alliance'} initial={pending ? 'Mengirim…' : brief ? legacyJourney.send : support ? 'Kirim tawaran' : session ? 'Kirim permintaan sesi' : contact ? 'Kirim pesan' : 'Kirim aplikasi'} />}
          type='submit' disabled={preview || pending || !consent || availability !== 'ready'} />
      </div>
      <p className='db-status' role='status' data-state={status?.state}>{status?.message}</p>
    </form>
  )
}
