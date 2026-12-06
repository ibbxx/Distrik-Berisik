import type { IncomingMessage, ServerResponse } from 'node:http'
import { intakeConsentVersion, intakeEndpoint, liveIntakeConsentVersion, postgresIntakeConsentVersion, validateIntake } from '../src/lib/alliance-intake.ts'
import type { IntakeMode, IntakeReceipt, IntakeSubmission } from '../src/lib/alliance-intake.ts'

type SubmissionResult = (IntakeReceipt & { created: boolean }) | null
type IntakeWriter = { submit(submission: IntakeSubmission): SubmissionResult | Promise<SubmissionResult> }

const maxBodyBytes = 16_384
const loopbackHost = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i
const loopbackAddresses = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

function send(response: ServerResponse, status: number, body: object) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  })
  response.end(JSON.stringify(body))
}

async function readBody(request: IncomingMessage) {
  const chunks: Buffer[] = []
  let bytes = 0
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length
    if (bytes > maxBodyBytes) return null
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

export function createIntakeMiddleware(store: IntakeWriter, mode: IntakeMode = 'local', liveOrigin?: string) {
  const consentVersion = mode === 'live' ? liveIntakeConsentVersion : mode === 'postgres' ? postgresIntakeConsentVersion : intakeConsentVersion

  return async (request: IncomingMessage, response: ServerResponse, next: () => void) => {
    if (request.url !== intakeEndpoint) return next()

    const host = request.headers.host ?? ''
    if (mode !== 'live' && (!loopbackHost.test(host) || !loopbackAddresses.has(request.socket.remoteAddress ?? ''))) {
      return send(response, 403, { error: 'Penerimaan lokal hanya tersedia dari komputer ini.' })
    }
    if (request.method === 'GET') return send(response, 200, { mode })
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'GET, POST')
      return send(response, 405, { error: 'Metode tidak didukung.' })
    }
    const expected = mode === 'live' ? liveOrigin && request.headers.origin === liveOrigin
      : request.headers.origin === 'http://' + host || request.headers.origin === 'https://' + host
    if (!expected) {
      return send(response, 403, { error: 'Buka formulir dari alamat situs ini.' })
    }
    if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
      return send(response, 415, { error: 'Format pengiriman tidak didukung.' })
    }
    if (Number(request.headers['content-length']) > maxBodyBytes) {
      return send(response, 413, { error: 'Ukuran aplikasi melebihi batas.' })
    }

    try {
      const text = await readBody(request)
      if (text === null) {
        response.setHeader('Connection', 'close')
        return send(response, 413, { error: 'Ukuran aplikasi melebihi batas.' })
      }
      let body: unknown
      try {
        body = JSON.parse(text)
      } catch {
        return send(response, 400, { error: 'Data pengiriman tidak dapat dibaca.' })
      }

      const submission = validateIntake(body, consentVersion)
      if (!submission) return send(response, 422, { error: 'Periksa isian dan persetujuan sebelum mengirim kembali.' })
      const result = await store.submit(submission)
      if (!result) return send(response, 409, { error: 'Kiriman ini sudah memakai referensi yang sama. Coba lagi.' })
      return send(response, result.created ? 201 : 200, { reference: result.reference, status: result.status })
    } catch {
      if (!response.destroyed) send(response, 503, { error: 'Data belum dapat dikonfirmasi. Coba kirim kembali.' })
    }
  }
}
