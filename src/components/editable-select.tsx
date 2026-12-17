import { useContext, type SelectHTMLAttributes } from 'react'
import { useCopy } from '@/content/cms-context'
import { VisualEditing } from '@/content/visual-editing'

export type OptionGroup = { label?: string; options: readonly string[] }
export type SelectCopy = { group: string; label: string; sections: OptionGroup[] }

export function EditableSelect({ group, label, placeholder, options, sections, ...props }: Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> & {
  group: string
  label: string
  placeholder?: string
  options: readonly (string | { value: string; label: string })[]
  sections?: OptionGroup[]
}) {
  const editing = useContext(VisualEditing)
  const copy = useCopy(group)
  const target: SelectCopy = {
    group, label,
    sections: [
      ...(placeholder ? [{ label: 'Teks pilihan awal', options: [placeholder] }] : []),
      ...(sections ?? [{ options: options.map(option => typeof option === 'string' ? option : option.label) }])
    ]
  }

  const optionLabel = (initial: string) => copy(initial).trim() || initial

  return <>
    <select {...props}>
      {placeholder && <option value=''>{optionLabel(placeholder)}</option>}
      {options.map(option => {
        const { value, label } = typeof option === 'string' ? { value: option, label: option } : option
        return <option key={value} value={value}>{optionLabel(label)}</option>
      })}
    </select>
    {editing && <button className='visual-edit-options' type='button' data-edit-options={JSON.stringify(target)}>
      Sunting pilihan · {copy(label)}
    </button>}
  </>
}
