import { useCopy } from '@/content/cms-context'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ActionButton } from '@/components/ui/action-button'
import { getPathQuestion, getSessionForProfile, pathDraftStorageKey, pathQuestions, restorePathDraft } from '@/content/blueprint'
import { intakeConsentVersion, intakeEndpoint, postgresIntakeConsentVersion } from '@/lib/alliance-intake'
import type { IntakeKind, IntakeMode, IntakeReceipt } from '@/lib/alliance-intake'
import { downloadTextFile } from '@/lib/utils'

const statusLabels = { pending: 'Menunggu peninjauan', in_review: 'Sedang ditinjau', closed: 'Ditutup' }

function readSessionAnswers() {
  if (new URLSearchParams(window.location.search).get('from') !== 'find-your-path') return []

  try {
    const draft = restorePathDraft(window.sessionStorage.getItem(pathDraftStorageKey))
    return draft.step === pathQuestions.length ? draft.answers : []
  } catch {
    return []
  }
}

export default function AllianceIntake({ kind, officialUrl }: { kind: IntakeKind; officialUrl?: string }) {
  const copy = useCopy("Formulir Alliance")
  const session = kind === 'session'
  const title = copy(session ? 'Draf permintaan sesi' : 'Draf pendaftaran anggota')
  const [answers] = useState(() => session ? readSessionAnswers() : [])
  const [segment, setSegment] = useState(answers[0] ?? '')
  const [level, setLevel] = useState(answers[1] ?? '')
  const [format, setFormat] = useState(answers[2] ?? '')
  const [need, setNeed] = useState(answers[3] ?? '')
  const [status, setStatus] = useState<{ message: string; state: 'loading' | 'error' | 'success' }>()
  const [intakeMode, setIntakeMode] = useState<IntakeMode | null>(null)
  const [consent, setConsent] = useState(false)
  const [pending, setPending] = useState(false)
  const [receipt, setReceipt] = useState<IntakeReceipt | null>(null)
  const form = useRef<HTMLFormElement>(null)
  const submitting = useRef(false)
  const attempt = useRef<{ fields: string; requestId: string } | null>(null)
  const sessionTitle = session && segment && level ? getSessionForProfile(segment, level).title : null
  const formatQuestion = getPathQuestion(2, segment)
  const postgresPreview = intakeMode === 'postgres'
  const consentVersion = postgresPreview ? postgresIntakeConsentVersion : intakeConsentVersion

  useEffect(() => {
    if (import.meta.env.MODE !== 'intake') return
    const controller = new AbortController()
    fetch(intakeEndpoint, { signal: controller.signal, cache: 'no-store' })
      .then(async response => response.ok ? (await response.json()).mode : null)
      .then(mode => {
        if (!controller.signal.aborted && (mode === 'local' || mode === 'postgres')) setIntakeMode(mode)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  function saveDraft(element: HTMLFormElement) {
    const details = [...new FormData(element)]
      .map(([label, value]) => label + ': ' + String(value).trim())
    if (sessionTitle) details.unshift('Jenis sesi: ' + sessionTitle)
    downloadTextFile(
      session ? 'draf-permintaan-sesi-distrik-berisik.txt' : 'draf-pendaftaran-distrik-berisik.txt',
      [title + ' Distrik Berisik', '', ...details].join('\n')
    )
    setStatus({ message: copy(intakeMode ? 'Unduhan draf dimulai.' : 'Unduhan draf dimulai. Data belum dikirim.'), state: 'success' })
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!intakeMode) {
      saveDraft(event.currentTarget)
      return
    }
    if (!consent || submitting.current) return

    const fields = Object.fromEntries(new FormData(event.currentTarget))
    const serialized = JSON.stringify(fields)
    if (attempt.current?.fields !== serialized) {
      attempt.current = { fields: serialized, requestId: crypto.randomUUID() }
    }

    submitting.current = true
    setPending(true)
    setStatus({ message: copy('Mencatat kiriman…'), state: 'loading' })
    try {
      const response = await fetch(intakeEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, fields, consentVersion, requestId: attempt.current.requestId }),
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
    }
  }

  if (receipt) {
    return (
      <div className='db-card db-status' role='status' data-state='success'>
        <h3>{session ? copy("Permintaan sesi tercatat") : copy("Aplikasi Alliance tercatat")}</h3>
        <p>{copy(statusLabels[receipt.status])} · <strong>{copy("Referensi ")}{receipt.reference}</strong></p>
        <p>{postgresPreview ? copy("Kiriman contoh disimpan di database yang terhubung untuk peninjauan.")
          : copy("Kiriman disimpan pada komputer yang menjalankan preview ini untuk peninjauan lokal.")}</p>
      </div>
    )
  }

  return (
    <form ref={form} className='db-form' onSubmit={submit} aria-label={intakeMode ? (session ? copy("Permintaan sesi") : copy("Aplikasi Alliance")) : title}>
      {officialUrl && <div><ActionButton href={officialUrl} label={copy("Buka formulir resmi")} icon='up-right' /></div>}
      <p>{intakeMode ? copy("Mode penerimaan lokal. Gunakan data contoh untuk mencoba pengiriman.") : officialUrl
        ? copy("Anda juga dapat menyiapkan dan mengunduh draf di perangkat Anda.")
        : copy("Siapkan dan unduh draf di perangkat Anda. Kanal pengiriman resmi menunggu konfirmasi.")}</p>
      {answers.length > 0 && <p>{copy("Segmen, level, format, dan kebutuhan diambil dari Find Your Path. Anda dapat mengubahnya di bawah.")}</p>}
      <fieldset className='db-intake-fields' disabled={pending}>
        <label className='db-field'>{copy("Nama")}<input name='Nama' autoComplete='name' required maxLength={120} />
        </label>
        <label className='db-field'>{copy("Email")}<input name='Email' type='email' autoComplete='email' required maxLength={254} />
        </label>
        {!session && (
          <label className='db-field'>{copy("Kota")}<input name='Kota' autoComplete='address-level2' required maxLength={100} />
          </label>
        )}
        <div className='db-field'>
          <label htmlFor='intake-segment'>{copy("Segmen")}</label>
          <select id='intake-segment' name='Segmen' value={segment} onChange={event => {
            setSegment(event.target.value)
            setFormat('')
            setNeed('')
          }} required>
            <option value=''>{copy("Pilih segmen")}</option>
            {getPathQuestion(0)?.options.map(option => <option key={option} value={option}>{copy(option)}</option>)}
          </select>
        </div>
        <div className='db-field'>
          <label htmlFor='intake-level'>{copy("Tahap perkembangan")}</label>
          <select id='intake-level' name='Level' value={level} onChange={event => setLevel(event.target.value)} required>
            <option value=''>{copy("Pilih tahap")}</option>
            {getPathQuestion(1)?.options.map(option => <option key={option} value={option}>{copy(option)}</option>)}
          </select>
        </div>
        {session ? (
          <>
            <div className='db-field'>
              <label htmlFor='intake-format'>{segment === 'Media' ? copy("Jenis media") : copy("Format karya")}{copy(" (opsional)")}</label>
              <select id='intake-format' name='Format' value={format} onChange={event => setFormat(event.target.value)} disabled={!segment}>
                <option value=''>{copy("Pilih jika sudah tahu")}</option>
                {formatQuestion?.options.map(option => <option key={option} value={option}>{copy(option)}</option>)}
              </select>
            </div>
            <div className='db-field'>
              <label htmlFor='intake-need'>{copy("Kebutuhan utama")}</label>
              <select id='intake-need' name='Kebutuhan' value={need} onChange={event => setNeed(event.target.value)} disabled={!segment} required>
                <option value=''>{copy("Pilih kebutuhan")}</option>
                {getPathQuestion(3, segment)?.options.map(option => <option key={option} value={option}>{copy(option)}</option>)}
              </select>
            </div>
            {sessionTitle && <p>{copy("Jenis sesi yang sesuai ")}<strong>{copy(sessionTitle)}</strong></p>}
            <label className='db-field'>{copy("Catatan tambahan (opsional)")}<textarea name='Catatan tambahan' rows={4} maxLength={1000} />
            </label>
          </>
        ) : (
          <>
            <label className='db-field'>{copy("Tautan karya atau profil institusi (opsional)")}<input name='Tautan karya' type='url' maxLength={500} />
            </label>
            <label className='db-field'>{copy("Kebutuhan")}<textarea name='Kebutuhan' rows={3} required maxLength={1000} />
            </label>
            <label className='db-field'>{copy("Motivasi bergabung")}<textarea name='Motivasi' rows={4} required maxLength={2000} />
            </label>
          </>
        )}
      </fieldset>
      {intakeMode ? (
        <>
          <label className='db-quiz-option'>
            <input type='checkbox' checked={consent} disabled={pending} onChange={event => setConsent(event.target.checked)} />
            <span>{postgresPreview ? copy("Saya setuju data contoh yang saya isi disimpan di database yang terhubung untuk peninjauan.")
              : copy("Saya setuju data yang saya isi disimpan pada komputer ini untuk peninjauan lokal.")}</span>
          </label>
          <div className='db-actions'>
            <ActionButton label={pending ? copy("Mengirim…") : session ? copy("Kirim permintaan sesi") : copy("Kirim aplikasi")} type='submit' disabled={pending || !consent} />
            <ActionButton label={copy("Unduh draf")} disabled={pending} onClick={() => { if (form.current?.reportValidity()) saveDraft(form.current) }} />
          </div>
        </>
      ) : <div><ActionButton label={copy("Unduh draf")} type='submit' /></div>}
      <p className='db-status' role='status' data-state={status?.state}>{status?.message}</p>
    </form>
  )
}
