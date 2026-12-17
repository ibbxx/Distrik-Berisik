import { useContext, type ReactNode } from 'react'
import { VisualEditing } from '@/content/visual-editing'
import { useCms } from '@/content/cms-context'
import { defaultCopy } from '@/content/copy-defaults'
export function EditableCopy({ group, initial, children }: { group: string; initial: string; children?: ReactNode }) {
  const editing = useContext(VisualEditing)
  const { snapshot } = useCms()
  const fallback = defaultCopy(initial)
  const value = snapshot.copy[group]?.[initial] ?? (fallback !== initial ? fallback : children ?? initial)
  return editing ? <span data-edit-copy={JSON.stringify([group, initial])}>{value === '' ? 'Teks kosong' : value}</span> : <>{value}</>
}
