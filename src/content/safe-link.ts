export function safeLink(value: string) {
  if (!value) return true
  if (/\s|[\\\u0000-\u001f]/.test(value)) return false
  if (value.startsWith('#')) return /^#[\w-]+$/.test(value)
  if (value.startsWith('/') && !value.startsWith('//')) return true
  try {
    const url = new URL(value)
    return ['https:', 'http:', 'mailto:', 'tel:'].includes(url.protocol) && !url.username && !url.password
  } catch {
    return false
  }
}
