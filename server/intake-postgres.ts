import { createHash } from 'node:crypto'
import postgres from 'postgres'
import type { IntakeReceipt, IntakeStatus, IntakeSubmission } from '../src/lib/alliance-intake.ts'

type ReviewRow = IntakeReceipt & {
  kind: IntakeSubmission['kind']
  createdAt: Date
  updatedAt: Date
}

export function openPostgresIntakeStore(connectionString: string) {
  const url = URL.parse(connectionString)
  if (!url?.hostname || (url.protocol !== 'postgres:' && url.protocol !== 'postgresql:')) {
    throw new Error('Koneksi Alliance memerlukan URL Postgres yang valid.')
  }

  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  const sql = postgres(connectionString, {
    ssl: loopback ? undefined : 'verify-full',
    max: 2,
    max_pipeline: 1,
    prepare: false,
    connect_timeout: 5,
    query_timeout: 8
  })

  return {
    async submit(submission: IntakeSubmission) {
      const { requestId, kind, data, consentVersion } = submission
      const fingerprint = createHash('sha256').update(JSON.stringify([kind, data, consentVersion])).digest('hex')
      const [inserted] = await sql<IntakeReceipt[]>`
        insert into alliance_private.submissions (request_id, request_fingerprint, kind, data, consent_version)
        values (${requestId}, ${fingerprint}, ${kind}, ${sql.json(data)}, ${consentVersion})
        on conflict (request_id) do nothing
        returning reference, status
      `
      if (inserted) return { ...inserted, created: true }

      // A fresh statement can see a competing insert after ON CONFLICT has waited for it.
      const [existing] = await sql<IntakeReceipt[]>`
        select reference, status from alliance_private.submissions
        where request_id = ${requestId} and request_fingerprint = ${fingerprint}
      `
      return existing ? { ...existing, created: false } : null
    },
    async list() {
      return sql<ReviewRow[]>`
        select reference, kind, status, created_at as "createdAt", updated_at as "updatedAt"
        from alliance_private.submissions order by created_at desc
      `
    },
    async find(reference: string) {
      const [row] = await sql<(ReviewRow & { consentVersion: string; data: IntakeSubmission['data'] })[]>`
        select reference, kind, status, created_at as "createdAt", updated_at as "updatedAt",
          consent_version as "consentVersion", data
        from alliance_private.submissions where reference = ${reference}
      `
      return row
    },
    async update(reference: string, status: IntakeStatus) {
      const result = await sql`update alliance_private.submissions set status = ${status} where reference = ${reference}`
      return result.count === 1
    },
    close() {
      return sql.end({ timeout: 2 })
    }
  }
}
