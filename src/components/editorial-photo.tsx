import { useState } from 'react'
import { editorialPhotos, photoSlots } from '@/content/editorial'
import type { EditorialImage, EditorialPhotoSlot } from '@/content/editorial'
import { photoPlacement, useCms, useCopy } from '@/content/cms-context'

export default function EditorialPhoto({ slot, photo }: { slot: EditorialPhotoSlot; photo?: EditorialImage }) {
  const { ratio, placeholder } = photoSlots[slot]
  const { snapshot, images } = useCms()
  const copy = useCopy('Foto')
  const image = photo ?? photoPlacement(snapshot.photos[slot], images) ?? (slot === 'creator-portrait' ? undefined : editorialPhotos[slot])
  const [failedSrc, setFailedSrc] = useState<string>()
  const shown = image && image.src !== failedSrc ? image : undefined

  return (
    <figure className='db-photo-slot' data-photo-slot={slot}>
      <div className={'db-photo-media db-photo-' + ratio} data-photo-state={shown ? 'filled' : 'placeholder'}>
        {shown ? (
          <img
            key={shown.src}
            src={shown.src}
            srcSet={shown.srcSet}
            sizes={shown.srcSet ? '(max-width: 767px) 100vw, 820px' : undefined}
            alt={shown.alt}
            width={shown.width}
            height={shown.height}
            loading='lazy'
            decoding='async'
            style={shown.focalPoint ? { objectPosition: shown.focalPoint.join('% ') + '%' } : undefined}
            onError={() => setFailedSrc(shown.src)}
          />
        ) : <span>{copy(placeholder)}</span>}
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
