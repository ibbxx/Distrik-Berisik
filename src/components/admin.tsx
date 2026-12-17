import { lazy, Suspense, useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { createClient, type Session } from '@supabase/supabase-js'
import LoginPage from './ui/login-page'
import { requestAdmin, type AdminApi } from './admin-api'
import './admin.css'

const Workspace = lazy(() => import('./admin-workspace').then(module => ({ default: module.Workspace })))
const DraftPreview = lazy(() => import('./admin-preview'))
const projectUrl = import.meta.env.VITE_SUPABASE_URL
const publicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const supabase = projectUrl && publicKey ? createClient(projectUrl, publicKey, {
  auth: { storage: window.sessionStorage, persistSession: true, detectSessionInUrl: false }
}) : null

function Login({ enabled }: { enabled: boolean | null }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !enabled || busy) return
    const fields = new FormData(event.currentTarget)
    const email = String(fields.get('email') ?? '').trim()
    const password = String(fields.get('password') ?? '')
    setBusy(true)
    setMessage('')
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage(error.status === 429
        ? 'Tunggu sebentar sebelum mencoba masuk lagi.'
        : 'Email atau kata sandi tidak cocok.')
    } catch {
      setMessage('Layanan masuk sedang tidak tersedia. Coba kembali.')
    } finally {
      setBusy(false)
    }
  }

  return <LoginPage enabled={supabase ? enabled : false} busy={busy} message={message} onSubmit={submit} />
}

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null)
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [uploadLimitMb, setUploadLimitMb] = useState(6)
  const accessToken = useRef('')

  useEffect(() => {
    let alive = true
    fetch('/api/admin/status', { cache: 'no-store' }).then(response => response.json())
      .then(result => {
        if (!alive) return
        setEnabled(result.available === true)
        if (Number.isInteger(result.uploadLimitMb) && result.uploadLimitMb > 0) setUploadLimitMb(result.uploadLimitMb)
      })
      .catch(() => { if (alive) setEnabled(false) })
    const subscription = supabase?.auth.onAuthStateChange((_, session) => {
      if (alive) {
        accessToken.current = session?.access_token ?? ''
        setSession(session)
      }
    })
    return () => { alive = false; subscription?.data.subscription.unsubscribe() }
  }, [])

  const api = useCallback<AdminApi>((path, options) => requestAdmin(accessToken.current, path, options), [])
  if (!session) return <Login enabled={enabled} />
  return <Suspense fallback={<p role='status'>Memuat ruang kerja…</p>}>
    {window.location.pathname.startsWith('/admin/preview') ? <DraftPreview api={api} /> :
      <Workspace key={session.user.id} api={api} user={session.user.email ?? 'Admin'} uploadLimitMb={uploadLimitMb} onSignOut={() => void supabase?.auth.signOut()} />}
  </Suspense>
}
