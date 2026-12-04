import type { Role } from './site'

export const dnaQuestions: readonly { question: string; options: Record<Role, string> }[] = [
  {
    question: 'Isu viral: apa yang ingin kamu lakukan?',
    options: { Investigator: 'Telusuri fakta', Explainer: 'Jelaskan sebab', Commentator: 'Uji narasi' }
  },
  {
    question: 'Karya ideal?',
    options: { Investigator: 'Liputan baru', Explainer: 'Penjelasan kompleksitas', Commentator: 'Esai perspektif' }
  },
  {
    question: 'Informasi bertentangan?',
    options: { Investigator: 'Cek sumber', Explainer: 'Petakan konteks', Commentator: 'Bandingkan argumen' }
  },
  {
    question: 'Skill yang ingin dikembangkan?',
    options: { Investigator: 'Wawancara', Explainer: 'Visualisasi', Commentator: 'Argumentasi' }
  },
  {
    question: 'Apa yang membuatmu puas?',
    options: { Investigator: 'Fakta baru', Explainer: 'Pemahaman', Commentator: 'Refleksi' }
  },
  {
    question: 'Apa yang mengganggumu?',
    options: { Investigator: 'Tanpa bukti', Explainer: 'Penjelasan membingungkan', Commentator: 'Argumen dangkal' }
  }
]

export type DnaDraft = { step: number; answers: Role[] }
export const emptyDnaDraft: DnaDraft = { step: 0, answers: [] }

export function restoreDnaDraft(value: string | null): DnaDraft {
  if (!value) return emptyDnaDraft

  try {
    const { step, answers } = JSON.parse(value)
    if (!Array.isArray(answers) || answers.length > dnaQuestions.length
      || !Number.isInteger(step) || step < 0 || step > answers.length) return emptyDnaDraft

    return answers.every((answer, index) => typeof answer === 'string' && Object.hasOwn(dnaQuestions[index].options, answer))
      ? { step, answers }
      : emptyDnaDraft
  } catch {
    return emptyDnaDraft
  }
}

export function scoreCreatorDna(answers: readonly Role[]) {
  const scores = (Object.keys(dnaQuestions[0].options) as Role[]).map(role => {
    const points = answers.filter(answer => answer === role).length
    return { role, points, percent: Math.round(points / dnaQuestions.length * 100) }
  })
  const highest = Math.max(...scores.map(score => score.points))
  return { scores, leading: scores.filter(score => score.points === highest).map(score => score.role) }
}
