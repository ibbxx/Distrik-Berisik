'use client'

import { ArrowRight } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'

type MenuItem = {
  label: string
  href: string
}

interface MenuVerticalProps {
  menuItems: MenuItem[]
  color?: string
  skew?: number
  linkClassName?: string
  onSelect?: () => void
}

export function MenuVertical({
  menuItems,
  color = '#ff6900',
  skew = 0,
  linkClassName = 'text-4xl font-semibold',
  onSelect
}: MenuVerticalProps) {
  const reduceMotion = useReducedMotion()
  const transition = { duration: reduceMotion ? 0 : 0.3, ease: 'easeOut' } as const

  return (
    <ul className='grid gap-4'>
      {menuItems.map((item, index) => (
        <li key={`${item.href}-${index}`} className='min-w-0'>
          <motion.a
            href={item.href}
            onClick={onSelect}
            className={`inline-flex max-w-full items-start gap-[.2em] overflow-hidden no-underline ${linkClassName}`}
            initial='initial'
            whileHover='active'
            whileFocus='active'
            variants={{ initial: {}, active: { color } }}
            transition={transition}
          >
            <motion.span
              aria-hidden='true'
              className='grid size-[.8em] shrink-0 place-items-center self-start mt-[.125em]'
              variants={{
                initial: { x: reduceMotion ? 0 : '-100%', opacity: 0 },
                active: { x: 0, opacity: 1 }
              }}
              transition={transition}
            >
              <ArrowRight strokeWidth={2.5} className='size-full' />
            </motion.span>
            <motion.span
              className='min-w-0 wrap-anywhere'
              variants={{
                initial: { x: reduceMotion ? 0 : '-1em', skewX: 0 },
                active: { x: 0, skewX: reduceMotion ? 0 : skew }
              }}
              transition={transition}
            >
              {item.label}
            </motion.span>
          </motion.a>
        </li>
      ))}
    </ul>
  )
}
