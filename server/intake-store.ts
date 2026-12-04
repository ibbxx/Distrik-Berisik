import { randomUUID } from 'node:crypto'
import { closeSync, constants, fstatSync, lstatSync, mkdirSync, openSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import type { IntakeStatus, IntakeSubmission } from '../src/lib/alliance-intake.ts'

// shortcut: temporary preview storage, use durable storage when a team starts reviewing live submissions.
export const localIntakePath = join(tmpdir(), 'distrik-berisik-intake', 'submissions.sqlite')

interface IntakeRow {
  reference: string
  kind: IntakeSubmission['kind']
  status: IntakeStatus
  createdAt: string
  updatedAt: string
}

export async function openIntakeStore(path = localIntakePath) {
  const { DatabaseSync } = await import('node:sqlite')
  const directory = dirname(path)
  mkdirSync(directory, { recursive: true, mode: 0o700 })
  const folder = lstatSync(directory)
  if (!folder.isDirectory() || (folder.mode & 0o077)) throw new Error('Intake directory must be private.')
  const fd = openSync(path, constants.O_CREAT | constants.O_RDWR | constants.O_NOFOLLOW, 0o600)
  try {
    const file = fstatSync(fd)
    if (!file.isFile() || (file.mode & 0o077)) throw new Error('Intake database must be private.')
  } finally {
    closeSync(fd)
  }

  const db = new DatabaseSync(path)
  try {
    db.exec(`
      PRAGMA busy_timeout = 3000;
      CREATE TABLE IF NOT EXISTS submissions (
        reference TEXT PRIMARY KEY,
        requestId TEXT NOT NULL UNIQUE,
        kind TEXT NOT NULL CHECK (kind IN ('application', 'session')),
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_review', 'closed')),
        data TEXT NOT NULL,
        consentVersion TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );
    `)
  } catch (error) {
    db.close()
    throw error
  }

  const insert = db.prepare(`
    INSERT INTO submissions (reference, requestId, kind, data, consentVersion, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(requestId) DO NOTHING
  `)
  const lookup = db.prepare('SELECT reference, kind, status, data, consentVersion FROM submissions WHERE requestId = ?')
  const list = db.prepare('SELECT reference, kind, status, createdAt, updatedAt FROM submissions ORDER BY createdAt DESC')
  const find = db.prepare('SELECT reference, kind, status, createdAt, updatedAt, consentVersion, data FROM submissions WHERE reference = ?')
  const update = db.prepare('UPDATE submissions SET status = ?, updatedAt = ? WHERE reference = ?')

  return {
    submit(submission: IntakeSubmission) {
      const now = new Date().toISOString()
      const payload = JSON.stringify(submission.data)
      const result = insert.run(randomUUID(), submission.requestId, submission.kind, payload, submission.consentVersion, now, now)
      const stored = lookup.get(submission.requestId)
      if (!stored || stored.kind !== submission.kind || stored.data !== payload || stored.consentVersion !== submission.consentVersion) return null
      return {
        reference: String(stored.reference), status: stored.status as IntakeStatus, created: result.changes === 1
      }
    },
    list() {
      return list.all() as unknown as IntakeRow[]
    },
    find(reference: string) {
      const row = find.get(reference)
      return row ? { ...row, data: JSON.parse(String(row.data)) } : undefined
    },
    update(reference: string, status: IntakeStatus) {
      return update.run(status, new Date().toISOString(), reference).changes === 1
    },
    close() {
      db.close()
    }
  }
}
