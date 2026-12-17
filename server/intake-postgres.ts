import { createHash } from 'node:crypto'
import postgres from 'postgres'
import { legacyBriefTopic, type IntakeKind, type IntakeReceipt, type IntakeReviewRow, type IntakeStatus, type IntakeSubmission } from '../src/lib/alliance-intake.ts'

type ReviewRow = IntakeReceipt & {
  kind: IntakeSubmission['kind']
  createdAt: Date
  updatedAt: Date
}

export function openPostgresIntakeStore(connectionString: string, ca?: Buffer) {
  const url = URL.parse(connectionString)
  if (!url?.hostname || (url.protocol !== 'postgres:' && url.protocol !== 'postgresql:')) {
    throw new Error('Koneksi Alliance memerlukan URL Postgres yang valid.')
  }

  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if (ca) url.searchParams.delete('sslrootcert')
  const sql = postgres(url.href, {
    ssl: loopback ? undefined : ca ? { ca, rejectUnauthorized: true } : 'verify-full',
    max: 2,
    max_pipeline: 1,
    prepare: false,
    connect_timeout: 5,
    query_timeout: 8
  })
  // Older databases stored only Alliance applications and sessions. The server
  // records the real category on new entries until their kind constraint is upgraded.
  const inboxKind = sql`coalesce(data->>'inboxKind', kind)`

  return {
    async check() {
      await sql`select reference from alliance_private.submissions limit 1`
    },
    async submit(submission: IntakeSubmission) {
      const { requestId, kind, data, consentVersion } = submission
      const fingerprint = createHash('sha256').update(JSON.stringify([kind, data, consentVersion])).digest('hex')
      const insert = (storedKind: IntakeKind, storedData: typeof data | (typeof data & { inboxKind: IntakeKind })) => sql<IntakeReceipt[]>`
        insert into alliance_private.submissions (request_id, request_fingerprint, kind, data, consent_version)
        values (${requestId}, ${fingerprint}, ${storedKind}, ${sql.json(storedData)}, ${consentVersion})
        on conflict (request_id) do nothing
        returning reference, status
      `
      const [inserted] = await insert(kind, data).catch(error => {
        if ((kind === 'contact' || kind === 'support') && error instanceof postgres.PostgresError &&
          error.code === '23514' && error.constraint_name === 'submissions_kind_check') {
          return insert('application', { ...data, inboxKind: kind })
        }
        throw error
      })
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
        select reference, ${inboxKind} as kind, status, created_at as "createdAt", updated_at as "updatedAt"
        from alliance_private.submissions order by created_at desc
      `
    },
    async listPage(kind: IntakeKind | null, status: IntakeStatus | null, offset: number, topic: string | null = null) {
      return sql<(ReviewRow & Pick<IntakeReviewRow, 'context' | 'topic' | 'source'>)[]>`
        select reference, ${inboxKind} as kind, status, created_at as "createdAt", updated_at as "updatedAt",
          case when ${inboxKind} = 'application' then data->>'segment'
               when ${inboxKind} = 'session' then data->>'sessionType'
               when data->>'topic' = ${legacyBriefTopic} then data->>'legacyPath'
               else data->>'topic' end as context,
          data->>'topic' as topic, data->>'source' as source
        from alliance_private.submissions
        where (${kind}::text is null or ${inboxKind} = ${kind})
          and (${status}::text is null or status = ${status})
          and (${topic}::text is null or data->>'topic' = ${topic})
        order by created_at desc, reference desc limit 51 offset ${offset}
      `
    },
    async find(reference: string) {
      const [row] = await sql<(ReviewRow & { consentVersion: string; data: IntakeSubmission['data'] })[]>`
        select reference, ${inboxKind} as kind, status, created_at as "createdAt", updated_at as "updatedAt",
          consent_version as "consentVersion", data - 'inboxKind' as data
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

export function createIntakeRuntime(env: NodeJS.ProcessEnv, ca?: Buffer) {
  const review = env.ALLIANCE_REVIEW_DATABASE_URL
    ? openPostgresIntakeStore(env.ALLIANCE_REVIEW_DATABASE_URL, ca) : undefined
  const writer = env.PUBLIC_INTAKE_ENABLED === 'true' && env.CMS_DATABASE_URL && review && env.DATABASE_URL
    ? openPostgresIntakeStore(env.DATABASE_URL, ca) : undefined
  return { intakeWriter: writer, intakeReview: review }
}
