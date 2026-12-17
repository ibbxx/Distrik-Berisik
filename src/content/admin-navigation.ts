export function adminSection(search: string): 'pages' | 'intake' | 'settings' | 'publish' {
  const section = new URLSearchParams(search).get('section')
  if (section === 'media') return 'settings'
  if (section === 'intake' || section === 'settings' || section === 'publish') return section
  return 'pages'
}
