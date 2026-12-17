import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { useCms } from '@/content/cms-context'

export function DeferredContent({ children, fallback, rootMargin = '240px 0px' }: {
  children: ReactNode; fallback: ReactNode; rootMargin?: string
}) {
  const { preview } = useCms()
  const container = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (preview || visible || !container.current) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      setVisible(true)
    }, { rootMargin })
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [preview, rootMargin, visible])

  return <div ref={container}>{preview || visible ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}</div>
}
