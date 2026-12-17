import type { ReactNode } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Button } from './button'

export function ActionButton({ label, type = 'button', active, icon, href, linkCopy, disabled, onClick, className }: {
  label: ReactNode
  type?: 'button' | 'submit'
  active?: boolean
  icon?: 'right' | 'up-right'
  href?: string
  linkCopy?: [group: string, initial: string]
  disabled?: boolean
  onClick?: () => void
  className?: string
}) {
  const Arrow = icon === 'up-right' ? ArrowUpRight : icon === 'right' ? ArrowRight : null
  const contents = <>{label}{Arrow && <Arrow aria-hidden size={16} className='shrink-0' />}</>
  const classes = ['db-action-button', className].filter(Boolean).join(' ')
  return href && !disabled
    ? <Button asChild className={classes}><a href={href} data-edit-link={linkCopy && JSON.stringify(linkCopy)} aria-current={active ? 'page' : undefined}>{contents}</a></Button>
    : <Button type={type} className={classes} disabled={disabled} onClick={onClick}>{contents}</Button>
}
