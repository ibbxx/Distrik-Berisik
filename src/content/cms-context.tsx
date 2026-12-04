import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'
import type { EditorialImage } from './editorial.ts'
import { cmsText, mediaUrl, seedCms } from './cms.ts'
import type { CmsSnapshot, MediaPlacement } from './cms.ts'
import { navigation } from './site.ts'

const CmsContext = createContext<{ snapshot: CmsSnapshot; preview: boolean; images: Record<string, string> }>({ snapshot: seedCms, preview: false, images: {} })

export function CmsProvider({ snapshot, preview = false, images = {}, children }: {
  snapshot: CmsSnapshot; preview?: boolean; images?: Record<string, string>; children: ReactNode
}) {
  return <CmsContext.Provider value={{ snapshot, preview, images }}>{children}</CmsContext.Provider>
}

export function useCms() {
  return useContext(CmsContext)
}

export function useCopy(group: string) {
  const { snapshot } = useCms()
  return (initial: string) => cmsText(snapshot, group, initial)
}

export function useCmsNavigation(path: string) {
  const { snapshot } = useCms()
  const copy = useCopy('Navigasi')
  const defaults = navigation(path)
  const links = snapshot.navigation.map(item => ({
    href: item.path, label: item.label, active: path === item.path || path.startsWith(item.path + '/')
  }))
  return {
    ...defaults,
    brand: { ...defaults.brand, name: copy(defaults.brand.name) },
    navCta: { ...defaults.navCta, label: copy(defaults.navCta.label), href: copy(defaults.navCta.href) },
    navShortcut: { ...defaults.navShortcut, label: copy(defaults.navShortcut.label), href: copy(defaults.navShortcut.href) },
    navLinks: { left: links.slice(0, 4), right: links.slice(4) }
  }
}

export function photoPlacement(placement: MediaPlacement | null | undefined, images: Record<string, string> = {}): EditorialImage | undefined {
  if (!placement) return undefined
  const preview = images[placement.assetId]
  return {
    src: preview ?? mediaUrl(placement.assetId, 960), alt: placement.alt,
    width: placement.width, height: placement.height,
    caption: placement.caption, credit: placement.credit, creditUrl: placement.creditUrl,
    focalPoint: [placement.x, placement.y],
    srcSet: preview ? undefined : ([480, 960, 1600] as const).map(width => mediaUrl(placement.assetId, width) + ' ' + width + 'w').join(', ')
  }
}
