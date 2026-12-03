import { loadEnv } from 'vite'
import { openIntakeStore } from './intake-store.ts'

const [command = 'list', reference, status] = process.argv.slice(2)
const validStatuses = ['pending', 'in_review', 'closed']

if (!(command === 'list' || (command === 'show' && reference)
  || (command === 'status' && reference && validStatuses.includes(status)))) {
  console.error('Gunakan list, show <referensi>, atau status <referensi> <pending|in_review|closed>.')
  process.exit(1)
}

const { DATABASE_URL, ALLIANCE_REVIEW_DATABASE_URL } = loadEnv('intake', process.cwd(), ['DATABASE_URL', 'ALLIANCE_REVIEW_DATABASE_URL'])
if (DATABASE_URL && !ALLIANCE_REVIEW_DATABASE_URL) {
  console.error('Atur ALLIANCE_REVIEW_DATABASE_URL untuk meninjau antrean Postgres.')
  process.exit(1)
}

const store = ALLIANCE_REVIEW_DATABASE_URL
  ? (await import('./intake-postgres.ts')).openPostgresIntakeStore(ALLIANCE_REVIEW_DATABASE_URL)
  : await openIntakeStore()
try {
  if (command === 'list') {
    console.table(await store.list())
  } else if (command === 'show') {
    const row = await store.find(reference)
    if (row) console.log(JSON.stringify(row, null, 2))
    else throw new Error('Referensi tidak ditemukan.')
  } else if (await store.update(reference, status)) {
    console.log('Status diperbarui.')
  } else {
    throw new Error('Referensi tidak ditemukan.')
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  await store.close()
}
