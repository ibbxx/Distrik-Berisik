import { VisualEditing } from '@/content/visual-editing'
import { useContext, useState } from 'react'
import { photoSlots } from '@/content/editorial'
import type { EditorialImage, EditorialPhotoSlot } from '@/content/editorial'
import { photoPlacement, useCms } from '@/content/cms-context'

export default function EditorialPhoto({ slot, photo, priority = false, sizes = '(max-width: 767px) 100vw, 820px' }: {
  slot: EditorialPhotoSlot; photo?: EditorialImage; priority?: boolean; sizes?: string
}) {
  const editing = useContext(VisualEditing)
  const { ratio } = photoSlots[slot]
  const { snapshot, images } = useCms()
  const image = photo ?? photoPlacement(snapshot.photos[slot], images)
  const [failedSrc, setFailedSrc] = useState<string>()
  const shown = image && image.src !== failedSrc ? image : undefined

  if (!shown) return editing ? <button type='button' data-photo-slot={slot} className='visual-empty-photo'>Tambah foto</button> : null

  return (
    <figure className='db-photo-slot' data-photo-slot={slot}>
      <div className={'db-photo-media db-photo-' + ratio} data-photo-state={shown ? 'filled' : 'placeholder'}>
        {(
          <img
            key={shown.src}
            src={shown.src}
            srcSet={shown.srcSet}
            sizes={shown.srcSet ? sizes : undefined}
            alt={shown.alt}
            width={shown.width}
            height={shown.height}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            decoding='async'
            style={shown.focalPoint ? { objectPosition: shown.focalPoint.join('% ') + '%' } : undefined}
            onError={() => setFailedSrc(shown.src)}
          />
        )}
      </div>
      {shown && (shown.caption || shown.credit) && (
        <figcaption>
          {shown.caption}
          {shown.caption && shown.credit && ' · '}
          {shown.creditUrl && shown.credit ? <a href={shown.creditUrl}>{shown.credit}</a> : shown.credit}
        </figcaption>
      )}
    </figure>
  )
}
