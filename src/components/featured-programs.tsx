import { useId, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { visibleEntries } from '@/content/cms'
import { useCms } from '@/content/cms-context'
import { DistrictLink } from './district-link'
import { EditableCopy } from './editable-copy'
import { CollectionControl } from './editable-list'

export function FeaturedPrograms({ editorial = false }: { editorial?: boolean }) {
  const { snapshot } = useCms()
  const detailId = useId()
  const [selected, setSelected] = useState('cjdp')
  const items = visibleEntries(snapshot, 'programs')
  const active = items.find(item => item.slug === selected) ?? items[0]

  if (!active) return <><CollectionControl collection='programs' /><p><EditableCopy group='Programs' initial='Belum ada program pilihan yang diterbitkan.' /></p></>

  return (
    <><CollectionControl collection='programs' /><div className={editorial ? 'program-frame' : 'db-program-index'}>
      <div className={editorial ? 'program-list' : 'db-program-options'} role='group' aria-label='Pilih program'>
        {items.map(item => <button key={item.slug} type='button' aria-controls={detailId}
          className={editorial ? 'program-option' + (item.slug === active.slug ? ' selected' : '') : undefined}
          aria-pressed={item.slug === active.slug} onClick={() => setSelected(item.slug)}>
          {item.program?.short || item.title}{editorial && <ArrowUpRight size={18} aria-hidden />}
        </button>)}
      </div>
      <article id={detailId} className={editorial ? 'program-detail' : 'db-card db-program-feature'} aria-live='polite'>
        <h3 data-edit-field={JSON.stringify({ kind: 'entry', collection: 'programs', id: active.id, field: 'title' })}>{active.title}</h3>
        <p data-edit-field={JSON.stringify({ kind: 'entry', collection: 'programs', id: active.id, field: 'description' })}>{active.description}</p>
        {editorial && active.program?.duration && <p className='program-meta'>{active.program.duration}</p>}
        {editorial
          ? <a className='btn light' href={'/programs/' + active.slug}><EditableCopy group='Programs' initial='Lihat program' /><ArrowUpRight size={16} aria-hidden /></a>
          : <div className='db-actions'><DistrictLink href={'/programs/' + active.slug}><EditableCopy group='Programs' initial='Lihat program' /></DistrictLink></div>}
      </article>
    </div></>
  )
}
