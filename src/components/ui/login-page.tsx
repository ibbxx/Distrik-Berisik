'use client'

import { useState, type FormEventHandler } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/login-page-utils/field'
import distrikBerisikLogo from '../../../image.png'

type LoginPageProps = {
  enabled: boolean | null
  busy: boolean
  message: string
  onSubmit: FormEventHandler<HTMLFormElement>
}

export function LoginPage({ enabled, busy, message, onSubmit }: LoginPageProps) {
  const [logo, setLogo] = useState(() => document.querySelector<HTMLMetaElement>('meta[name="db-login-logo"]')?.content || distrikBerisikLogo)
  return (
    <main className='admin-theme admin-login'>
      <section className='admin-card admin-login-card'>
        <a href='/' aria-label='Beranda Distrik Berisik'>
          <img src={logo} alt='' width={72} height={72} onError={() => setLogo(distrikBerisikLogo)} />
        </a>
        <div>
          <h1>Masuk panel admin</h1>
          <FieldDescription>Gunakan akun yang diberi akses untuk mengelola situs.</FieldDescription>
        </div>
            {enabled === null ? (
              <FieldDescription role='status'>Memeriksa koneksi panel…</FieldDescription>
            ) : !enabled ? (
              <FieldDescription className='rounded-md border border-border bg-muted p-3' role='status'>
                Hubungkan Supabase CMS di server untuk mengaktifkan panel.
              </FieldDescription>
            ) : (
              <form onSubmit={onSubmit} aria-busy={busy} aria-label='Masuk panel admin'>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor='admin-email'>Email admin</FieldLabel>
                    <Input className='min-h-11' id='admin-email' name='email' type='email' autoComplete='username' required />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor='admin-password'>Kata sandi</FieldLabel>
                    <Input className='min-h-11' id='admin-password' name='password' type='password' autoComplete='current-password' required />
                  </Field>
                  {message && <p className='rounded-md border border-border bg-muted p-3 text-sm' role='alert'>{message}</p>}
                  <Button type='submit' disabled={busy} className='admin-primary min-h-11 w-full'>{busy ? 'Sedang masuk…' : 'Masuk'}</Button>
                </FieldGroup>
              </form>
            )}
      </section>
    </main>
  )
}

export default LoginPage
