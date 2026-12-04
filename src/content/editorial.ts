export interface EditorialImage {
  src: string
  alt: string
  width?: number
  height?: number
  caption?: string
  credit?: string
  creditUrl?: string
  srcSet?: string
  focalPoint?: [number, number]
}

type PhotoRatio = 'landscape' | 'wide' | 'portrait'
type PublicationPhotoSlot = 'home-story' | 'about-archive' | 'alliance-fieldwork' | 'programs-documentation' | 'research-fieldwork' | 'insights-editorial'
export type EditorialPhotoSlot = PublicationPhotoSlot | 'creator-portrait'

export const photoSlots: Record<EditorialPhotoSlot, { ratio: PhotoRatio; placeholder: string }> = {
  'home-story': { ratio: 'landscape', placeholder: 'Dokumentasi perjalanan menyusul' },
  'about-archive': { ratio: 'landscape', placeholder: 'Foto arsip Distrik Berisik menyusul' },
  'alliance-fieldwork': { ratio: 'landscape', placeholder: 'Dokumentasi kegiatan Alliance menyusul' },
  'programs-documentation': { ratio: 'wide', placeholder: 'Dokumentasi program menyusul' },
  'research-fieldwork': { ratio: 'wide', placeholder: 'Dokumentasi riset menyusul' },
  'insights-editorial': { ratio: 'wide', placeholder: 'Foto editorial menyusul' },
  'creator-portrait': { ratio: 'portrait', placeholder: 'Potret kreator menyusul' }
}

export const editorialPhotos: Partial<Record<PublicationPhotoSlot, EditorialImage & { width: number; height: number }>> = {}
