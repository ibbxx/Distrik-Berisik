import { readFile, writeFile } from 'node:fs/promises'

const [html, supabaseCa] = await Promise.all([
  readFile(new URL('../dist/index.html', import.meta.url), 'utf8'),
  readFile(new URL('./certs/supabase-prod-ca-2021.crt', import.meta.url), 'utf8')
])

// The Node.js function imports these assets because Vercel builds the static output separately.
await writeFile(new URL('./vercel-assets.mjs', import.meta.url),
  'export const html = ' + JSON.stringify(html) + '\n' +
  'export const supabaseCa = ' + JSON.stringify(supabaseCa) + '\n')
