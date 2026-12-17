// Remove deleted images from historical snapshots so restoring text cannot resurrect a deleted file.
export function withoutMedia(value: unknown, id: string): unknown {
  if (Array.isArray(value)) return value.filter(item => !(item?.type === 'photo' && item.image?.assetId === id)).map(item => withoutMedia(item, id))
  if (!value || typeof value !== 'object') return value
  if ('assetId' in value && value.assetId === id) return null
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withoutMedia(item, id)]))
}
