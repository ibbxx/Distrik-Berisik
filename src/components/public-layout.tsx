import type { ReactNode } from 'react'
import { useCopy } from '@/content/cms-context'

type Crumb = { label: string; href: string }

export function PageHeader({ label, title, description, parent }: {
  label: string; title: string; description: string; parent?: Crumb
}) {
  const copy = useCopy("Umum")
  return (
    <header className='db-page-header'>
      {parent && (
        <nav aria-label={copy("Breadcrumb")} className='db-breadcrumb'>
          <a href='/'>{copy("Home")}</a>
          <span aria-hidden>/</span>
          <a href={parent.href}>{parent.label}</a>
          <span aria-hidden>/</span>
          <span aria-current='page'>{title}</span>
        </nav>
      )}
      <div className='db-page-title'>
        {label.trim().toLowerCase() !== title.trim().toLowerCase() && label !== parent?.label && <p className='db-label'>{label}</p>}
        <h1>{title}</h1>
      </div>
      {description && <p className='db-lead'>{description}</p>}
    </header>
  )
}

export function Section({ title, children, id, stacked = false }: {
  title: string; children: ReactNode; id?: string; stacked?: boolean
}) {
  return (
    <section className={stacked ? 'db-section' : 'db-section db-section-rail'} id={id}>
      <h2>{title}</h2>
      <div className='db-section-body'>{children}</div>
    </section>
  )
}
