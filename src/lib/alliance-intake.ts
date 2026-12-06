import { getPathQuestion, getSessionForProfile } from '../content/blueprint.ts'

export const intakeEndpoint = '/api/alliance-intake'
export const intakeConsentVersion = 'alliance-intake-local-v1'
export const postgresIntakeConsentVersion = 'alliance-intake-postgres-preview-v1'
export const liveIntakeConsentVersion = 'district-intake-v1'
export const supportTopics = ['Pendanaan misi', 'Kemitraan', 'Dukungan sumber daya', 'Kolaborasi LEGACY'] as const
export const intakeKinds = ['application', 'session', 'support'] as const
export const intakeStatuses = ['pending', 'in_review', 'closed'] as const
export type IntakeMode = 'local' | 'postgres' | 'live'
export type IntakeKind = (typeof intakeKinds)[number]
export type IntakeStatus = (typeof intakeStatuses)[number]

export interface IntakeReceipt {
  reference: string
  status: IntakeStatus
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function validateIntake(value: unknown, consentVersion = intakeConsentVersion) {
  if (!isRecord(value) || (value.kind !== 'application' && value.kind !== 'session' &&
      !(value.kind === 'support' && consentVersion === liveIntakeConsentVersion))
    || value.consentVersion !== consentVersion || typeof value.requestId !== 'string'
    || !uuid.test(value.requestId) || !isRecord(value.fields)) return null

  const fields = value.fields
  function read(name: string, limit: number) {
    const entry = fields[name]
    return typeof entry === 'string' && entry.length <= limit ? entry.trim() : null
  }

  const name = read('Nama', 120)
  const address = read('Email', 254)
  if (!name || !address || !email.test(address) || fields.website) return null
  if (value.kind === 'support') {
    const topic = read('Topik', 80)
    const notes = read('Catatan', 2000)
    if (!topic || !notes || !supportTopics.some(option => option === topic)) return null
    return {
      requestId: value.requestId, kind: value.kind, consentVersion: value.consentVersion,
      data: { name, email: address, topic, notes }
    }
  }

  const segment = read('Segmen', 30)
  const level = read('Level', 30)
  if (!segment || !level
    || !getPathQuestion(0)?.options.includes(segment) || !getPathQuestion(1)?.options.includes(level)) return null

  const profile = { name, email: address, segment, level }
  if (value.kind === 'session') {
    const format = read('Format', 60)
    const need = read('Kebutuhan', 80)
    const notes = read('Catatan tambahan', 1000)
    if (format === null || (format && !getPathQuestion(2, segment)?.options.includes(format))
      || !need || !getPathQuestion(3, segment)?.options.includes(need) || notes === null) return null

    return {
      requestId: value.requestId, kind: value.kind, consentVersion: value.consentVersion,
      data: { ...profile, format, need, notes, sessionType: getSessionForProfile(segment, level).title }
    }
  }

  const city = read('Kota', 100)
  const portfolio = read('Tautan karya', 500)
  const need = read('Kebutuhan', 1000)
  const motivation = read('Motivasi', 2000)
  if (!city || portfolio === null || !need || !motivation) return null
  if (portfolio) {
    try {
      const link = new URL(portfolio)
      if ((link.protocol !== 'https:' && link.protocol !== 'http:') || link.username || link.password) return null
    } catch {
      return null
    }
  }

  return {
    requestId: value.requestId, kind: value.kind, consentVersion: value.consentVersion,
    data: { ...profile, city, portfolio, need, motivation }
  }
}

export type IntakeSubmission = NonNullable<ReturnType<typeof validateIntake>>

export type IntakeReviewRow = IntakeReceipt & {
  kind: IntakeKind
  createdAt: string
  updatedAt: string
}
export type IntakeReviewDetail = IntakeReviewRow & {
  consentVersion: string
  data: Record<string, string>
}
