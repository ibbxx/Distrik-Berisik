import { EditableCopy } from '@/components/editable-copy'
import { useCms, useCopy } from '@/content/cms-context'
import { useEffect, useState } from 'react'
import { ActionButton } from '@/components/ui/action-button'
import type { CmsSnapshot } from '@/content/cms'
import { qualityChecks } from '@/content/site-lists'
import { ListControls, ListText, useSiteList } from './editable-list'
import { downloadTextFile } from '@/lib/utils'

const storageKey = 'distrik-berisik:quality-check:v1'
const completion = 'Checklist completed. Lakukan pemeriksaan editorial terakhir sebelum publikasi.'

function readChecklist(snapshot: CmsSnapshot) {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(storageKey) ?? '[]')
    return qualityChecks(snapshot, saved)
  } catch {
    return new Set<string>()
  }
}

export default function QualityCheck() {
  const copy = useCopy("Quality Check")
  const { snapshot, preview } = useCms()
  const criteria = useSiteList('quality')
  const [checked, setChecked] = useState(() => preview ? new Set<string>() : readChecklist(snapshot))
  const count = criteria.length
  const checkedCount = criteria.filter(item => checked.has(item.id)).length
  const complete = count > 0 && checkedCount === count

  useEffect(() => {
    if (preview) return
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify([...checked]))
    } catch {
      // The checklist still works when browser storage is unavailable.
    }
  }, [checked, preview])

  function toggleCriterion(id: string, selected: boolean) {
    setChecked(current => {
      const next = new Set(current)
      if (selected) next.add(id)
      else next.delete(id)
      return next
    })
  }

  function downloadChecklist() {
    const lines = criteria.map(({ id, title, description }) =>
      (checked.has(id) ? '[x] ' : '[ ] ') + title + (description ? ' — ' + description : '')
    )
    downloadTextFile('quality-check-distrik-berisik.txt', [
      copy('Quality Check · Distrik Berisik'),
      checkedCount + '/' + count + ' kriteria diperiksa.',
      '',
      ...lines,
      ...(complete ? ['', copy(completion)] : [])
    ].join('\n'))
  }

  return (
    <section className='db-card db-quiz' aria-labelledby='quality-criteria'>
      <h2 id='quality-criteria'><EditableCopy group="Quality Check" initial="Enam kriteria editorial">{count === 6 ? 'Enam kriteria editorial' : 'Kriteria editorial'}</EditableCopy></h2>
      <p className='db-muted'><EditableCopy group='Quality Check' initial='Centang kriteria yang sudah Anda periksa. Unduhan mencatat semua kriteria yang sudah dicentang maupun yang masih terbuka.' /></p>
      {count > 0 && <progress value={checkedCount} max={count} aria-label={copy("Progres Quality Check")} />}
      <div role='status'>
        <p><strong>{checkedCount}/{count}</strong><EditableCopy group="Quality Check" initial={" kriteria diperiksa."}>{copy(" kriteria diperiksa.")}</EditableCopy></p>
        {complete && <span className='sr-only'><EditableCopy group="Quality Check" initial={completion}>{copy(completion)}</EditableCopy></span>}
      </div>
      <fieldset aria-labelledby='quality-criteria'>
        {criteria.map(item => (
          <label key={item.id} className='db-quiz-option db-quality-criterion'>
            <input
              type='checkbox'
              checked={checked.has(item.id)}
              onChange={event => toggleCriterion(item.id, event.currentTarget.checked)}
            />
            <span>
              <strong><ListText list='quality' item={item} /></strong>
              <span className='db-muted'><ListText list='quality' item={item} field='description' /></span>
            </span>
          </label>
        ))}
      </fieldset>
      <ListControls list='quality' />
      {complete && <p className='db-quality-completion' aria-hidden='true'><EditableCopy group="Quality Check" initial={completion}>{copy(completion)}</EditableCopy></p>}
      <div className='db-actions'>
        <ActionButton label={<EditableCopy group='Quality Check' initial={"Unduh checklist"} />} onClick={downloadChecklist} />
        <button className='db-text-link db-quiz-text-button' type='button' onClick={() => setChecked(new Set())}><EditableCopy group="Quality Check" initial={"Reset checklist"}>{copy("Reset checklist")}</EditableCopy></button>
      </div>
    </section>
  )
}
