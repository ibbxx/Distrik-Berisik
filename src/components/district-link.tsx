import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Button } from './ui/button'

export function DistrictLink({ href, children }: { href: string; children: ReactNode }) {
  return <Button asChild variant='outline'><a href={href}>{children}<ArrowUpRight aria-hidden /></a></Button>
}
