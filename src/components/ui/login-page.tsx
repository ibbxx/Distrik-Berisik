'use client'

import type { FormEventHandler } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/login-page-utils/field'
import { GradientMesh } from '@/components/ui/login-page-utils/gradient-mesh'
import distrikBerisikLogo from '../../../image.png'

type LoginPageProps = {
  enabled: boolean | null
  busy: boolean
  message: string
  onSubmit: FormEventHandler<HTMLFormElement>
}

export function LoginPage({ enabled, busy, message, onSubmit }: LoginPageProps) {
  return (
    <main className='grid min-h-svh bg-background text-foreground lg:grid-cols-2'>
      <div className='flex min-w-0 flex-col p-6 md:p-10'>
        <header className='flex justify-center md:justify-start'>
          <a href='/' aria-label='Beranda Distrik Berisik'
            className='inline-flex rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4'>
            <img src={distrikBerisikLogo} alt='' width={80} height={80} className='size-20 rounded-lg' />
          </a>
        </header>
        <div className='flex flex-1 items-center justify-center py-12'>
          <div className='w-full max-w-sm'>
            <div className='mb-7 flex flex-col items-center gap-2 text-center'>
              <h1 className='text-2xl font-bold tracking-tight'>Masuk panel admin</h1>
              <FieldDescription className='text-balance'>
                Gunakan akun yang diberi akses untuk mengelola situs.
              </FieldDescription>
            </div>
            {enabled === null ? (
              <FieldDescription className='text-center' role='status'>Memeriksa koneksi panel…</FieldDescription>
            ) : !enabled ? (
              <FieldDescription className='rounded-md border border-border bg-muted p-3' role='status'>
                Hubungkan Supabase CMS di server untuk mengaktifkan panel.
              </FieldDescription>
            ) : (
              <form onSubmit={onSubmit} aria-busy={busy} aria-label='Masuk panel admin'>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor='admin-email'>Email admin</FieldLabel>
                    <Input id='admin-email' name='email' type='email' autoComplete='username' required />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor='admin-password'>Kata sandi</FieldLabel>
                    <Input id='admin-password' name='password' type='password' autoComplete='current-password' required />
                  </Field>
                  {message && <p className='rounded-md border border-border bg-muted p-3 text-sm' role='alert'>{message}</p>}
                  <Button type='submit' disabled={busy} className='w-full'>{busy ? 'Sedang masuk…' : 'Masuk'}</Button>
                </FieldGroup>
              </form>
            )}
          </div>
        </div>
      </div>
      <div className='relative hidden bg-muted lg:block' aria-hidden='true'>
        <GradientMesh />
      </div>
    </main>
  )
}

export default LoginPage
