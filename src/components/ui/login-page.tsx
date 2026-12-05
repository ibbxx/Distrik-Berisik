'use client'

import type { FormEventHandler } from 'react'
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
  return (
    <main className='min-h-svh border-t-4 border-primary bg-background text-foreground'>
      <div className='mx-auto grid min-w-0 max-w-5xl gap-8 p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-14 md:py-20'>
        <header className='flex items-start bg-primary p-5 md:min-h-48 md:p-8'>
          <a href='/' aria-label='Beranda Distrik Berisik'
            className='inline-flex rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground'>
            <img src={distrikBerisikLogo} alt='' width={80} height={80} className='size-20 md:size-28' />
          </a>
        </header>
        <div className='flex min-w-0 items-start'>
          <div className='w-full max-w-sm'>
            <div className='mb-6 border-b border-border pb-4'>
              <h1 className='mb-2 text-3xl font-semibold tracking-tight'>Masuk panel admin</h1>
              <FieldDescription className='text-balance'>
                Gunakan akun yang diberi akses untuk mengelola situs.
              </FieldDescription>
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
                  <Button type='submit' disabled={busy} className='min-h-11 w-full'>{busy ? 'Sedang masuk…' : 'Masuk'}</Button>
                </FieldGroup>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

export default LoginPage
