import type { Obligation } from '../domain/types'

export interface ClassifiedClause {
  sourceId: string
  clauseId: string
  excerpt: string
  category: string
  obligation: Obligation
  constraint?: string
  uncertainty?: string
}

const TOPIC_KEYWORDS: Record<string, string[]> = {
  eligibility: ['registration', 'eligible', 'incorporate'],
  technical: ['methodology', 'schedule', 'approach', 'portal'],
  staffing: ['manager', 'staff', 'personnel', 'pm '],
  finance: ['financial', 'usd', 'budget', 'exceed', 'price'],
  deliverables: ['training', 'accessibility', 'deliverable'],
  compliance: ['certification', 'must not', 'prohibited'],
  formatting: ['submitted separately', 'format', 'forms'],
}

export function classifyClause(clauseId: string, excerpt: string): ClassifiedClause {
  const lower = excerpt.toLowerCase()
  let obligation: Obligation = 'informational'
  let uncertainty: string | undefined

  if (/\bmust\s+not\b|\bshall\s+not\b|\bprohibited\b/.test(lower)) obligation = 'prohibited'
  else if (/\bmust\b|\bshall\b|\brequired\b|\bnot exceed\b/.test(lower)) obligation = 'mandatory'
  else if (/\bshould\b|\brecommended\b/.test(lower)) obligation = 'recommended'
  else if (/\bif\b|\bwhen\b|\bprovided that\b/.test(lower)) obligation = 'conditional'
  else uncertainty = 'Ambiguous modal verb'

  let category = 'general'
  for (const [cat, words] of Object.entries(TOPIC_KEYWORDS)) {
    if (words.some((w) => lower.includes(w))) {
      category = cat
      break
    }
  }

  let constraint: string | undefined
  const money = excerpt.match(/USD\s*([\d,]+)/i)
  if (money) constraint = `ceiling USD ${money[1]}`

  return {
    sourceId: 'doc-v1',
    clauseId,
    excerpt,
    category,
    obligation,
    constraint,
    uncertainty,
  }
}

/** Small labelled keyword classifier for topic prediction */
export function predictTopic(text: string): string {
  const scores: Record<string, number> = {}
  const tokens = text.toLowerCase()
  for (const [topic, words] of Object.entries(TOPIC_KEYWORDS)) {
    scores[topic] = words.reduce((s, w) => (tokens.includes(w) ? s + 1 : s), 0)
  }
  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]
  return best && best[1] > 0 ? best[0] : 'general'
}