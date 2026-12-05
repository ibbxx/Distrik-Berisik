import { useId, useState } from 'react'
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ChevronDown, type LucideIcon } from 'lucide-react'

type NavigationLink = {
  label: string
  href: string
  description?: string
  icon?: LucideIcon
}

export type DropdownNavItem = {
  id: string | number
  label: string
  link?: string
  subMenus?: { title?: string; items: NavigationLink[] }[]
}

const triggerClass = 'relative flex min-h-11 w-full items-center justify-between gap-3 rounded-full px-4 text-left text-sm font-medium'

export function DropdownNavigation({ navItems, current }: {
  navItems: DropdownNavItem[]
  current?: string
}) {
  const id = useId()
  const reduceMotion = useReducedMotion()
  const [openMenu, setOpenMenu] = useState<DropdownNavItem['id'] | null>(null)
  const closeMenu = () => setOpenMenu(null)
  const activeLink = (href: string) => href === current ? (href.startsWith('#') ? 'location' : 'page') : undefined

  return (
    <nav aria-label='Navigasi footer' className='pt-4'>
      <LayoutGroup id={id}>
        <ul className='grid list-none items-start gap-2 sm:flex sm:flex-wrap'>
          {navItems.map(({ id: itemId, label, link, subMenus }) => {
            const panelId = `${id}-${itemId}`
            const expanded = openMenu === itemId
            if (!subMenus?.length) return link && (
              <li key={itemId} className='sm:flex-1'>
                <a className={triggerClass} href={link} aria-current={activeLink(link)}>
                  {label}<ArrowUpRight aria-hidden size={16} />
                </a>
              </li>
            )

            return (
              <li key={itemId} className='min-w-0 sm:flex-[2]'
                onBlur={event => {
                  if (expanded && !event.currentTarget.contains(event.relatedTarget)) closeMenu()
                }}
                onKeyDown={event => {
                  if (event.key === 'Escape' && expanded) {
                    event.stopPropagation()
                    closeMenu()
                    event.currentTarget.querySelector('button')?.focus()
                  }
                }}>
                <button type='button' className={triggerClass} aria-expanded={expanded}
                  aria-controls={expanded ? panelId : undefined}
                  onClick={() => setOpenMenu(value => value === itemId ? null : itemId)}>
                  {expanded && <motion.span aria-hidden layoutId={reduceMotion ? undefined : 'highlight'}
                    className='pointer-events-none absolute inset-0 rounded-full bg-current/10' />}
                  <span>{label}</span><ChevronDown aria-hidden size={16} className={expanded ? 'rotate-180' : undefined} />
                </button>
                {expanded && (
                  <motion.div id={panelId} layoutId={reduceMotion ? undefined : 'panel'}
                    initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }}
                    className='tpf-dropdown-panel mt-2 grid gap-4 rounded-xl border border-border bg-background p-3 text-foreground'>
                    {subMenus.map(({ title, items }, index) => (
                      <div key={title ?? index}>
                        {title && <p className='mb-2 text-xs font-semibold text-muted-foreground'>{title}</p>}
                        <ul className='grid gap-1'>
                          {items.map(({ label: itemLabel, href, description, icon: Icon = ArrowUpRight }) => (
                            <li key={href}>
                              <a href={href} aria-current={activeLink(href)} onClick={closeMenu}
                                className='flex min-h-11 min-w-0 items-center gap-2 rounded-md px-2 text-sm hover:bg-accent aria-[current]:underline'>
                                <Icon aria-hidden size={16} className='shrink-0' />
                                <span className='min-w-0 wrap-anywhere'>
                                  {itemLabel}
                                  {description && <span className='block text-xs text-muted-foreground'>{description}</span>}
                                </span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </motion.div>
                )}
              </li>
            )
          })}
        </ul>
      </LayoutGroup>
    </nav>
  )
}
