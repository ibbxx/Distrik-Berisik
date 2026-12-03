import { useState } from 'react'
import { editorialPhotos, photoSlots } from '@/content/editorial'
import type { EditorialImage, EditorialPhotoSlot } from '@/content/editorial'

export default function EditorialPhoto({ slot, photo }: { slot: EditorialPhotoSlot; photo?: EditorialImage }) {
  const { ratio, placeholder } = photoSlots[slot]
  const image = photo ?? (slot === 'creator-portrait' ? undefined : editorialPhotos[slot])
  const [failedSrc, setFailedSrc] = useState<string>()
  const shown = image && image.src !== failedSrc ? image : undefined

  return (
    <figure className='db-photo-slot' data-photo-slot={slot}>
      <div className={'db-photo-media db-photo-' + ratio} data-photo-state={shown ? 'filled' : 'placeholder'}>
        {shown ? (
          <img
            key={shown.src}
            src={shown.src}
            alt={shown.alt}
            width={shown.width}
            height={shown.height}
            loading='lazy'
            decoding='async'
            onError={() => setFailedSrc(shown.src)}
          />
        ) : <span>{placeholder}</span>}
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
