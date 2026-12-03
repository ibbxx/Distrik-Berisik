import { useEffect, useState } from 'react'
import { InkButton } from '@/components/ui/elias-author-hero'
import { qualityCriteria } from '@/content/blueprint'
import { downloadTextFile } from '@/lib/utils'

const storageKey = 'distrik-berisik:quality-check:v1'
const completion = 'Checklist completed. Lakukan pemeriksaan editorial terakhir sebelum publikasi.'

function readChecklist() {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(storageKey) ?? '[]')
    return new Set(Array.isArray(saved) ? qualityCriteria.map(item => item.title).filter(title => saved.includes(title)) : [])
  } catch {
    return new Set<string>()
  }
}

export default function QualityCheck() {
  const [checked, setChecked] = useState(readChecklist)
  const count = qualityCriteria.length
  const complete = checked.size === count

  useEffect(() => {
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify([...checked]))
    } catch {
      // The checklist still works when browser storage is unavailable.
    }
  }, [checked])

  function toggleCriterion(title: string, selected: boolean) {
    setChecked(current => {
      const next = new Set(current)
      if (selected) next.add(title)
      else next.delete(title)
      return next
    })
  }

  function downloadChecklist() {
    const lines = qualityCriteria.map(({ title, description }) =>
      (checked.has(title) ? '[x] ' : '[ ] ') + title + ' — ' + description
    )
    downloadTextFile('quality-check-distrik-berisik.txt', [
      'Quality Check · Distrik Berisik',
      checked.size + '/' + count + ' kriteria diperiksa.',
      '',
      ...lines,
      ...(complete ? ['', completion] : [])
    ].join('\n'))
  }

  return (
    <section className='db-card db-quiz' aria-labelledby='quality-criteria'>
      <h2 id='quality-criteria'>Enam kriteria editorial</h2>
      <progress value={checked.size} max={count} aria-label='Progres Quality Check' />
      <div role='status'>
        <p><strong>{checked.size}/{count}</strong> kriteria diperiksa.</p>
        {complete && <span className='sr-only'> {completion}</span>}
      </div>
      <fieldset aria-labelledby='quality-criteria'>
        {qualityCriteria.map(({ title, description }) => (
          <label key={title} className='db-quiz-option db-quality-criterion'>
            <input
              type='checkbox'
              checked={checked.has(title)}
              onChange={event => toggleCriterion(title, event.currentTarget.checked)}
            />
            <span>
              <strong lang='en'>{title}</strong>
              <span className='db-muted'>{description}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {complete && <p className='db-quality-completion' aria-hidden='true'>{completion}</p>}
      <div className='db-actions'>
        <InkButton label='Unduh checklist' onClick={downloadChecklist} />
        <button className='db-text-link db-quiz-text-button' type='button' onClick={() => setChecked(new Set())}>Reset checklist</button>
      </div>
    </section>
  )
}
